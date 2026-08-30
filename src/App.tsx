import React, { useState, useEffect } from 'react';
import { Header, AppViewMode } from './components/Header';
import { GlobalSearch } from './components/Search/GlobalSearch';
import { SmartSearchEngine } from './components/CallWizard/SmartSearchEngine';
import { CallGreeting } from './components/CallWizard/CallGreeting';
import { CallValidationRGPD } from './components/CallWizard/CallValidationRGPD';
import { AreaSelector } from './components/CallWizard/AreaSelector';
import { TopicSelector } from './components/CallWizard/TopicSelector';
import { FlowRunner } from './components/CallWizard/FlowRunner';
import { CallTrail } from './components/CallWizard/CallTrail';
import { VisionNavigator } from './components/DecisionGPS/VisionNavigator';
import { TrainingModeView } from './components/Training/TrainingModeView';
import { EngineTestView } from './components/Testing/EngineTestView';
import { FlowsDashboardView } from './components/Admin/FlowsDashboardView';
import { FlowManagerModal } from './components/Admin/FlowManagerModal';
import { GebalisLogo } from './components/Common/GebalisLogo';
import { CallBreadcrumb } from './components/Common/CallBreadcrumb';
import { INITIAL_AREAS, INITIAL_FLOWS, INITIAL_TOPICS } from './data/initialFlows';
import { CallSession, Flow, Area, Topic, RgpdValidationState } from './types/flow';
import { ShieldCheck, PhoneCall, Layers, Sparkles, BookOpen, Search, Compass } from 'lucide-react';

const createInitialSession = (): CallSession => ({
  id: `call_${Date.now()}`,
  operatorName: localStorage.getItem('gebalis_operator_name') || 'Ana Silva',
  startTime: new Date(),
  activeStage: 'greeting',
  rgpd: {
    status: 'pending',
    nifValidated: false,
    birthDateValidated: false,
    citizenCardValidated: false,
    addressValidated: false,
  },
  selectedAreaId: null,
  selectedTopicId: null,
  selectedFlowId: null,
  currentNodeId: null,
  historyTrail: [],
  notes: '',
  trainingMode: false,
  viewMode: 'guided',
});

export default function App() {
  const [flows, setFlows] = useState<Flow[]>(() => {
    const saved = localStorage.getItem('gebalis_custom_flows');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_FLOWS;
      }
    }
    return INITIAL_FLOWS;
  });

  const [areas] = useState<Area[]>(INITIAL_AREAS);
  const [topics] = useState<Topic[]>(INITIAL_TOPICS);
  const [session, setSession] = useState<CallSession>(createInitialSession);
  const [currentMode, setCurrentMode] = useState<AppViewMode>('operation');
  const [operationSubView, setOperationSubView] = useState<'decision_gps' | 'wizard'>('decision_gps');
  const [isFlowManagerOpen, setIsFlowManagerOpen] = useState(false);
  const [searchTab, setSearchTab] = useState<'smart' | 'catalog'>('smart');

  // Save operator name preference
  const handleUpdateOperatorName = (name: string) => {
    localStorage.setItem('gebalis_operator_name', name);
    setSession((prev) => ({ ...prev, operatorName: name }));
  };

  // Reset / New Call
  const handleNewCall = () => {
    setSession(createInitialSession());
    setCurrentMode('operation');
  };

  // Navigation handlers
  const handleAdvanceToRgpd = (citizenInfo: { name: string; address: string }) => {
    setSession((prev) => ({
      ...prev,
      activeStage: 'rgpd',
      notes: `Munícipe: ${citizenInfo.name} | Morada: ${citizenInfo.address}`,
    }));
  };

  const handleValidateRgpd = (isValid: boolean, details: Partial<RgpdValidationState>) => {
    setSession((prev) => ({
      ...prev,
      rgpd: {
        ...prev.rgpd,
        ...details,
        status: isValid ? 'validated' : 'failed',
      },
      activeStage: isValid ? 'area_select' : 'blocked_rgpd',
    }));
  };

  const handleContinueToAreas = () => {
    setSession((prev) => ({
      ...prev,
      activeStage: 'area_select',
    }));
  };

  const handleSelectArea = (areaId: string) => {
    setSession((prev) => ({
      ...prev,
      selectedAreaId: areaId,
      selectedTopicId: null,
      selectedFlowId: null,
      currentNodeId: null,
      activeStage: 'topic_select',
    }));
  };

  const handleSelectTopic = (topicId: string, flowId?: string) => {
    const matchedFlow = flowId
      ? flows.find((f) => f.id === flowId)
      : flows.find((f) => f.topicId === topicId);

    const targetFlow = matchedFlow || flows[0];

    setSession((prev) => ({
      ...prev,
      selectedTopicId: topicId,
      selectedFlowId: targetFlow.id,
      currentNodeId: targetFlow.startNodeId,
      activeStage: 'flow_execution',
      historyTrail: [
        {
          stepNumber: 1,
          nodeId: targetFlow.startNodeId,
          nodeTitle: targetFlow.nodes[0]?.title || 'Início',
          nodeType: targetFlow.nodes[0]?.type || 'start',
          timestamp: new Date().toLocaleTimeString(),
        },
      ],
    }));
  };

  const handleDirectSearchSelect = (flowId: string, matchedIntent?: string, userPrompt?: string) => {
    const targetFlow = flows.find((f) => f.id === flowId);
    if (!targetFlow) return;

    setCurrentMode('operation');
    setSession((prev) => ({
      ...prev,
      userQuery: userPrompt,
      detectedIntent: matchedIntent || targetFlow.intent,
      isDebtContext: targetFlow.debtRelevant,
      selectedAreaId: targetFlow.areaId,
      selectedTopicId: targetFlow.topicId,
      selectedFlowId: targetFlow.id,
      currentNodeId: targetFlow.startNodeId,
      activeStage: 'flow_execution',
      historyTrail: [
        {
          stepNumber: 1,
          nodeId: targetFlow.startNodeId,
          nodeTitle: targetFlow.nodes[0]?.title || 'Início do Procedimento',
          nodeType: targetFlow.nodes[0]?.type || 'start',
          timestamp: new Date().toLocaleTimeString(),
        },
      ],
    }));
  };

  const handleAdvanceNode = (nextNodeId: string, decisionTaken?: string) => {
    const curFlow = flows.find((f) => f.id === session.selectedFlowId);
    if (!curFlow) return;

    const targetNode = curFlow.nodes.find((n) => n.id === nextNodeId);
    if (!targetNode) return;

    setSession((prev) => ({
      ...prev,
      currentNodeId: nextNodeId,
      historyTrail: [
        ...prev.historyTrail,
        {
          stepNumber: prev.historyTrail.length + 1,
          nodeId: targetNode.id,
          nodeTitle: targetNode.title,
          nodeType: targetNode.type,
          decisionTaken,
          timestamp: new Date().toLocaleTimeString(),
        },
      ],
    }));
  };

  const handleBackToPreviousNode = () => {
    if (session.historyTrail.length <= 1) return;

    const newTrail = [...session.historyTrail];
    newTrail.pop();
    const previousStep = newTrail[newTrail.length - 1];

    setSession((prev) => ({
      ...prev,
      currentNodeId: previousStep.nodeId,
      historyTrail: newTrail,
    }));
  };

  const handleBackToTopics = () => {
    setSession((prev) => ({
      ...prev,
      activeStage: 'topic_select',
      selectedFlowId: null,
      currentNodeId: null,
    }));
  };

  const handleBackToAreas = () => {
    setSession((prev) => ({
      ...prev,
      activeStage: 'area_select',
      selectedAreaId: null,
      selectedTopicId: null,
      selectedFlowId: null,
      currentNodeId: null,
    }));
  };

  const handleBackToRgpd = () => {
    setSession((prev) => ({
      ...prev,
      activeStage: 'rgpd',
    }));
  };

  const handleBackToGreeting = () => {
    setSession((prev) => ({
      ...prev,
      activeStage: 'greeting',
    }));
  };

  const handleImportFlows = (newFlows: Flow[]) => {
    setFlows(newFlows);
    localStorage.setItem('gebalis_custom_flows', JSON.stringify(newFlows));
  };

  const handleResetToDefaultFlows = () => {
    setFlows(INITIAL_FLOWS);
    localStorage.removeItem('gebalis_custom_flows');
  };

  // Selected Entities
  const currentArea = areas.find((a) => a.id === session.selectedAreaId);
  const currentTopic = topics.find((t) => t.id === session.selectedTopicId);
  const currentFlow = flows.find((f) => f.id === session.selectedFlowId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased">
      {/* Top Main Navigation */}
      <Header
        session={session}
        currentMode={currentMode}
        onChangeMode={setCurrentMode}
        onNewCall={handleNewCall}
        onOpenFlowManager={() => setIsFlowManagerOpen(true)}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* MODE 1: GPS OPERACIONAL DETERMINÍSTICO (PONTO DE ENTRADA ÚNICO) */}
        {currentMode === 'operation' && (
          <div className="space-y-4">
            <VisionNavigator
              flows={flows}
              onSelectOfficialFlow={(flowId) => {
                handleDirectSearchSelect(flowId);
              }}
            />
          </div>
        )}

        {/* MODE 2: TESTAR MOTOR DE FLUXOS (10 CASOS BENCHMARK) */}
        {currentMode === 'testing' && (
          <EngineTestView
            flows={flows}
            areas={areas}
            onLaunchFlow={(flowId, query) => {
              handleDirectSearchSelect(flowId, undefined, query);
            }}
          />
        )}

        {/* MODE 3: MODO FORMAÇÃO INTERACTIVO */}
        {currentMode === 'training' && (
          <TrainingModeView
            flows={flows}
            areas={areas}
            topics={topics}
            onStartRealFlow={(flowId) => {
              handleDirectSearchSelect(flowId);
            }}
          />
        )}

        {/* MODE 4: GESTÃO & AUDITORIA DOS 137 FLUXOS */}
        {currentMode === 'dashboard' && (
          <FlowsDashboardView
            flows={flows}
            areas={areas}
            topics={topics}
            onSelectFlow={(flowId) => {
              handleDirectSearchSelect(flowId);
            }}
          />
        )}
      </main>

      {/* Admin Flow Manager & Validator Modal */}
      <FlowManagerModal
        isOpen={isFlowManagerOpen}
        onClose={() => setIsFlowManagerOpen(false)}
        flows={flows}
        onImportFlows={handleImportFlows}
        onResetToDefault={handleResetToDefaultFlows}
      />
    </div>
  );
}
