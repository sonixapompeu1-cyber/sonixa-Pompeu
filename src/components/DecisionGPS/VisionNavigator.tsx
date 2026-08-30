import React, { useState, useMemo } from 'react';
import {
  Compass,
  Search,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Eye,
  X,
  Lock,
  UserCheck,
  Building,
  Briefcase
} from 'lucide-react';
import {
  DecisionNode,
  DecisionTrailStep,
  CitizenIdentity,
  GrandezzaScope
} from '../../types/decisionTree';
import {
  ROOT_DECISION_NODE_ID,
  VISION_DECISION_NODES,
  GRANDEZZA_SCOPES,
  findDecisionNodeByFlowId
} from '../../data/visionDecisionTreeData';
import { IdentityValidationGate } from './IdentityValidationGate';
import { ScopeSelector } from './ScopeSelector';
import { DecisionCard } from './DecisionCard';
import { DecisionResult } from './DecisionResult';
import { DecisionCallTrail } from './DecisionCallTrail';
import { FlowDiagramModal } from './FlowDiagramModal';
import { Flow } from '../../types/flow';

interface VisionNavigatorProps {
  flows: Flow[];
  onSelectOfficialFlow?: (flowId: string) => void;
}

export const VisionNavigator: React.FC<VisionNavigatorProps> = ({
  flows,
  onSelectOfficialFlow,
}) => {
  // Navigation State
  const [identity, setIdentity] = useState<CitizenIdentity | null>(null);
  const [currentScope, setCurrentScope] = useState<GrandezzaScope | null>(null);
  const [currentNodeId, setCurrentNodeId] = useState<string>(ROOT_DECISION_NODE_ID);
  const [trail, setTrail] = useState<DecisionTrailStep[]>([]);
  
  // Search & Preview State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [previewFlow, setPreviewFlow] = useState<Flow | null>(null);
  const [pendingSearchFlowId, setPendingSearchFlowId] = useState<string | null>(null);

  // Derive Current Screen: 'identity' | 'scope' | 'decision' | 'outcome'
  const currentScreen: 'identity' | 'scope' | 'decision' | 'outcome' = useMemo(() => {
    if (!identity || !identity.isValidated || !identity.isAuthorizedToAct) {
      return 'identity';
    }
    if (!currentScope && trail.length === 0) {
      return 'scope';
    }
    const node = VISION_DECISION_NODES[currentNodeId] || VISION_DECISION_NODES[ROOT_DECISION_NODE_ID];
    if (node?.isLeafOutcome) {
      return 'outcome';
    }
    return 'decision';
  }, [identity, currentScope, currentNodeId, trail]);

  // Current Decision Node
  const currentNode: DecisionNode = useMemo(() => {
    return VISION_DECISION_NODES[currentNodeId] || VISION_DECISION_NODES[ROOT_DECISION_NODE_ID];
  }, [currentNodeId]);

  // 1. Identity Validation Completed
  const handleIdentityValidated = (validIdentity: CitizenIdentity) => {
    setIdentity(validIdentity);

    // If operator clicked "Iniciar percurso" from search prior to validation, jump to it
    if (pendingSearchFlowId) {
      jumpToSearchedFlow(pendingSearchFlowId, validIdentity);
      setPendingSearchFlowId(null);
    }
  };

  // 2. Select Grandezza / Âmbito
  const handleSelectScope = (scope: GrandezzaScope) => {
    setCurrentScope(scope);
    setCurrentNodeId(scope.entryNodeId);
    setTrail([]);
  };

  // 3. Answer Decision (SIM / NÃO / custom option)
  const handleAnswer = (choice: 'SIM' | 'NÃO' | string, targetNodeId: string) => {
    if (!targetNodeId) return;

    const newStep: DecisionTrailStep = {
      stepIndex: trail.length + 1,
      nodeId: currentNode.id,
      decisionCode: currentNode.decisionCode || `DECISÃO ${trail.length + 1}`,
      area: currentNode.area,
      subarea: currentNode.subarea,
      question: currentNode.question,
      answerChosen: choice,
      answerTargetNodeId: targetNodeId,
      timestamp: new Date().toLocaleTimeString(),
    };

    setTrail((prev) => [...prev, newStep]);
    setCurrentNodeId(targetNodeId);
  };

  // 4. Back / Step Rewind
  const handleGoBack = () => {
    if (currentScreen === 'outcome') {
      if (trail.length > 0) {
        const lastStep = trail[trail.length - 1];
        setCurrentNodeId(lastStep.nodeId);
      }
      return;
    }

    if (trail.length > 0) {
      const newTrail = [...trail];
      const lastStep = newTrail.pop()!;
      setTrail(newTrail);
      setCurrentNodeId(lastStep.nodeId);
      return;
    }

    if (currentScreen === 'decision' && trail.length === 0) {
      // Return to Scope selection
      setCurrentScope(null);
      return;
    }

    if (currentScreen === 'scope') {
      // Return to Identity validation
      setIdentity(null);
    }
  };

  // 5. Jump to Specific Step in Call Trail
  const handleJumpToStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < trail.length) {
      const targetStep = trail[stepIndex];
      const newTrail = trail.slice(0, stepIndex);
      setTrail(newTrail);
      setCurrentNodeId(targetStep.nodeId);
    }
  };

  // Return directly to Identity validation
  const handleGoToIdentity = () => {
    setIdentity(null);
    setCurrentScope(null);
    setTrail([]);
    setCurrentNodeId(ROOT_DECISION_NODE_ID);
  };

  // Return directly to Scope selection
  const handleGoToScope = () => {
    setCurrentScope(null);
    setTrail([]);
    setCurrentNodeId(ROOT_DECISION_NODE_ID);
  };

  // Full reset for new call
  const handleRestart = () => {
    setIdentity(null);
    setCurrentScope(null);
    setTrail([]);
    setCurrentNodeId(ROOT_DECISION_NODE_ID);
    setSearchQuery('');
    setIsSearching(false);
    setPreviewFlow(null);
  };

  // Helper to jump to a searched flow
  const jumpToSearchedFlow = (flowId: string, activeIdentity: CitizenIdentity) => {
    const node = findDecisionNodeByFlowId(flowId);
    const targetFlow = flows.find((f) => f.id === flowId);

    if (node && targetFlow) {
      // Find matching scope if possible
      const matchingScope = GRANDEZZA_SCOPES.find(
        (s) => s.name.toLowerCase().includes(targetFlow.areaName.toLowerCase().slice(0, 4))
      ) || GRANDEZZA_SCOPES[0];

      setCurrentScope(matchingScope);

      const searchStep: DecisionTrailStep = {
        stepIndex: 1,
        nodeId: matchingScope.entryNodeId,
        decisionCode: 'LOCALIZAÇÃO DIRETA',
        area: targetFlow.areaName,
        subarea: targetFlow.topicTitle,
        question: `Pesquisa Direta: ${targetFlow.title}`,
        answerChosen: 'SELECIONADO',
        answerTargetNodeId: node.id,
        timestamp: new Date().toLocaleTimeString(),
      };

      setTrail([searchStep]);
      setCurrentNodeId(node.id);
      setIsSearching(false);
      setSearchQuery('');
      setPreviewFlow(null);

      if (onSelectOfficialFlow) {
        onSelectOfficialFlow(flowId);
      }
    }
  };

  // Search Results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase().trim();

    return flows
      .filter((flow) => {
        return (
          flow.title.toLowerCase().includes(query) ||
          flow.areaName.toLowerCase().includes(query) ||
          flow.topicTitle.toLowerCase().includes(query) ||
          (flow.number && flow.number.toString().includes(query)) ||
          (flow.code && flow.code.toLowerCase().includes(query)) ||
          flow.tags.some((t) => t.toLowerCase().includes(query)) ||
          flow.keywords.some((k) => k.toLowerCase().includes(query))
        );
      })
      .slice(0, 6);
  }, [searchQuery, flows]);

  // Handler when clicking "Iniciar Percurso" in search results
  const handleInitiateFromSearch = (flowId: string) => {
    if (!identity || !identity.isValidated || !identity.isAuthorizedToAct) {
      setPendingSearchFlowId(flowId);
      setIsSearching(false);
    } else {
      jumpToSearchedFlow(flowId, identity);
    }
  };

  return (
    <div id="vision-navigator-root" className="min-h-[calc(100vh-140px)] flex flex-col bg-slate-50/60 pb-16">
      {/* 1. Universal Call Trail */}
      <DecisionCallTrail
        identity={identity}
        grandezzaScope={currentScope}
        trail={trail}
        currentNode={currentNode}
        currentScreen={currentScreen}
        onGoToIdentity={handleGoToIdentity}
        onGoToScope={handleGoToScope}
        onJumpToStep={handleJumpToStep}
        onGoBack={handleGoBack}
      />

      {/* 2. Global Search Bar */}
      <div className="max-w-5xl mx-auto w-full px-4 pt-3 pb-1">
        <div className="relative">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              id="vision-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearching(Boolean(e.target.value));
              }}
              placeholder="Pesquisar catálogo de 137 fluxos (ex: elevador avariado, guia MB, portão, falecimento do titular)..."
              className="w-full pl-10 pr-24 py-2.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#00828A]/20 focus:border-[#00828A] transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setIsSearching(false);
                }}
                className="absolute right-3 text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                Limpar
              </button>
            )}
          </div>

          {/* Search Dropdown with "Ver Fluxo" & "Iniciar Percurso" */}
          {isSearching && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-slate-200 p-2.5 z-50 space-y-1.5 max-h-96 overflow-y-auto animate-in fade-in duration-150">
              <div className="px-3 py-1 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400">
                <span>{searchResults.length} Fluxos Encontrados</span>
                <span>Pesquisa de Apoio ao GPS</span>
              </div>

              {searchResults.map((result) => (
                <div
                  key={result.id}
                  className="p-3 rounded-xl border border-slate-100 hover:border-[#00828A]/40 bg-slate-50/50 hover:bg-slate-50 flex flex-wrap items-center justify-between gap-3 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                        {result.code || `FLUXO ${result.number || ''}`}
                      </span>
                      <span className="text-xs font-bold text-[#00828A] truncate">
                        {result.areaName}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                      {result.title}
                    </h4>
                    {result.description && (
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {result.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewFlow(result)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      <span>Ver Fluxo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleInitiateFromSearch(result.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00828A] hover:bg-[#006e75] text-white text-xs font-black shadow-2xs transition-all cursor-pointer"
                    >
                      <span>Iniciar Percurso</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pending Validation Notification if Search was used without identity */}
      {pendingSearchFlowId && currentScreen === 'identity' && (
        <div className="max-w-3xl mx-auto w-full px-4 pt-2">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-between gap-2 shadow-2xs">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Validação Obrigatória: Valide o munícipe abaixo para iniciar diretamente o percurso selecionado na pesquisa.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPendingSearchFlowId(null)}
              className="text-amber-700 hover:text-amber-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3. Main Operational GPS View (State-driven screen) */}
      <div className="flex-1 flex items-center justify-center py-4 sm:py-6">
        {/* SCREEN 1: Identity & Household Authorization Gate */}
        {currentScreen === 'identity' && (
          <IdentityValidationGate
            onValidated={handleIdentityValidated}
            initialIdentity={identity}
          />
        )}

        {/* SCREEN 2: Grandezza / Scope Selector */}
        {currentScreen === 'scope' && identity && (
          <ScopeSelector
            identity={identity}
            onSelectScope={handleSelectScope}
            onChangeIdentity={handleGoToIdentity}
          />
        )}

        {/* SCREEN 3: Decision Card (Binary or Multi-branch) */}
        {currentScreen === 'decision' && (
          <DecisionCard
            node={currentNode}
            stepNumber={trail.length + 1}
            totalStepsInPath={trail.length + 1}
            canGoBack={trail.length > 0 || Boolean(currentScope)}
            onAnswer={handleAnswer}
            onGoBack={handleGoBack}
          />
        )}

        {/* SCREEN 4: Terminal Outcome Result */}
        {currentScreen === 'outcome' && (
          <DecisionResult
            outcomeNode={currentNode}
            trail={trail}
            onRestart={handleRestart}
            onGoBack={handleGoBack}
          />
        )}
      </div>

      {/* MODO VER FLUXO: Diagrama Institucional Completo */}
      {previewFlow && (
        <FlowDiagramModal
          flow={previewFlow}
          onClose={() => setPreviewFlow(null)}
          onInitiateGPS={(targetId) => {
            setPreviewFlow(null);
            handleInitiateFromSearch(targetId);
          }}
        />
      )}
    </div>
  );
};
