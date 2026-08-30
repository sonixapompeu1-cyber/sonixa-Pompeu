import React from 'react';
import { ChevronRight, Phone, ShieldCheck, Layers, FileText, Compass, AlertCircle } from 'lucide-react';
import { CallSession, Area, Topic, Flow } from '../../types/flow';

interface CallBreadcrumbProps {
  session: CallSession;
  currentArea?: Area;
  currentTopic?: Topic;
  currentFlow?: Flow;
  onNavigateToStage: (stage: 'greeting' | 'rgpd' | 'area_select' | 'topic_select') => void;
}

export const CallBreadcrumb: React.FC<CallBreadcrumbProps> = ({
  session,
  currentArea,
  currentTopic,
  currentFlow,
  onNavigateToStage,
}) => {
  const isGreeting = session.activeStage === 'greeting';
  const isRgpd = session.activeStage === 'rgpd' || session.activeStage === 'blocked_rgpd';
  const isAreaSelect = session.activeStage === 'area_select';
  const isTopicSelect = session.activeStage === 'topic_select';
  const isFlowExecution = session.activeStage === 'flow_execution';

  // Calculate current node index
  const currentNodeIndex = currentFlow && session.currentNodeId
    ? currentFlow.nodes.findIndex((n) => n.id === session.currentNodeId)
    : -1;
  const currentStepNumber = currentNodeIndex >= 0 ? currentNodeIndex + 1 : (session.historyTrail.length || 1);

  return (
    <nav
      id="permanent-call-breadcrumb"
      aria-label="Breadcrumb de Atendimento"
      className="bg-white rounded-xl px-4 py-2.5 shadow-xs border border-slate-200 flex items-center justify-between gap-3 flex-wrap"
    >
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 flex-wrap">
        {/* 1. ATENDIMENTO */}
        <button
          type="button"
          onClick={() => onNavigateToStage('greeting')}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded transition-colors cursor-pointer ${
            isGreeting
              ? 'bg-[#E3067A] text-white font-black'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Phone className="w-3 h-3" />
          <span>ATENDIMENTO</span>
        </button>

        {/* Separator */}
        <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />

        {/* 2. VALIDAÇÃO */}
        <button
          type="button"
          onClick={() => onNavigateToStage('rgpd')}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded transition-colors cursor-pointer ${
            isRgpd
              ? session.activeStage === 'blocked_rgpd'
                ? 'bg-rose-600 text-white font-black'
                : 'bg-[#8CB82A] text-white font-black'
              : session.rgpd.status === 'validated'
              ? 'text-[#557218] hover:bg-[#f4f9eb]'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-3 h-3" />
          <span>
            {session.rgpd.status === 'validated'
              ? 'VALIDADA'
              : session.rgpd.status === 'failed'
              ? 'NÃO VALIDADA'
              : 'VALIDAÇÃO'}
          </span>
        </button>

        {/* 3. TEMA / ÁREA */}
        {(currentArea || isAreaSelect || isTopicSelect || isFlowExecution) && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <button
              type="button"
              onClick={() => onNavigateToStage('area_select')}
              disabled={session.rgpd.status !== 'validated'}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded transition-colors cursor-pointer ${
                isAreaSelect
                  ? 'bg-[#00828A] text-white font-black'
                  : currentArea
                  ? 'text-[#00828A] hover:bg-[#edf7f8]'
                  : 'text-slate-400'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>{currentArea ? currentArea.name.toUpperCase() : 'ESCOLHER TEMA'}</span>
            </button>
          </>
        )}

        {/* 4. ASSUNTO / TÓPICO */}
        {(currentTopic || isTopicSelect || isFlowExecution) && currentArea && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <button
              type="button"
              onClick={() => onNavigateToStage('topic_select')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded transition-colors cursor-pointer ${
                isTopicSelect
                  ? 'bg-[#E3067A] text-white font-black'
                  : currentTopic
                  ? 'text-[#E3067A] hover:bg-[#fdf2f7]'
                  : 'text-slate-400'
              }`}
            >
              <FileText className="w-3 h-3" />
              <span className="max-w-[200px] truncate">
                {currentTopic ? currentTopic.title.toUpperCase() : 'ESCOLHER ASSUNTO'}
              </span>
            </button>
          </>
        )}

        {/* 5. PASSO X / PROCEDIMENTO */}
        {isFlowExecution && currentFlow && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#E3067A] text-white font-black text-xs">
              <Compass className="w-3 h-3" />
              <span>PASSO {currentStepNumber} DE {currentFlow.nodes.length}</span>
            </span>
          </>
        )}
      </div>

      {/* Right side GPS locator indicator */}
      <div className="hidden md:flex items-center gap-2 text-[11px] font-bold text-slate-500">
        <span className="inline-block w-2 h-2 rounded-full bg-[#8CB82A] animate-pulse" />
        <span>GPS Procedimental Ativo</span>
      </div>
    </nav>
  );
};
