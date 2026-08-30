import React from 'react';
import { ChevronRight, MapPin, Undo2, UserCheck, Compass, CheckCircle2 } from 'lucide-react';
import { DecisionTrailStep, DecisionNode, CitizenIdentity, GrandezzaScope } from '../../types/decisionTree';

interface DecisionCallTrailProps {
  identity: CitizenIdentity | null;
  grandezzaScope: GrandezzaScope | null;
  trail: DecisionTrailStep[];
  currentNode?: DecisionNode | null;
  currentScreen: 'identity' | 'scope' | 'decision' | 'outcome';
  onGoToIdentity: () => void;
  onGoToScope: () => void;
  onJumpToStep: (stepIndex: number) => void;
  onGoBack: () => void;
}

export const DecisionCallTrail: React.FC<DecisionCallTrailProps> = ({
  identity,
  grandezzaScope,
  trail,
  currentNode,
  currentScreen,
  onGoToIdentity,
  onGoToScope,
  onJumpToStep,
  onGoBack,
}) => {
  return (
    <div id="decision-call-trail-bar" className="w-full bg-white/95 backdrop-blur-xs border-b border-slate-200 sticky top-16 z-30 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Active Breadcrumb Path */}
        <div className="flex items-center gap-1.5 flex-wrap text-xs">
          <div className="flex items-center gap-1 font-black text-slate-400 uppercase tracking-wider text-[10px] mr-1">
            <MapPin className="w-3.5 h-3.5 text-[#E3067A]" />
            <span>Call Trail:</span>
          </div>

          {/* 1. Início / Validação de Identidade */}
          <button
            type="button"
            id="trail-step-identity"
            onClick={onGoToIdentity}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
              currentScreen === 'identity'
                ? 'bg-[#00828A] text-white shadow-2xs'
                : identity?.isValidated
                ? 'bg-[#8CB82A]/15 text-[#557218] hover:bg-[#8CB82A]/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <UserCheck className="w-3 h-3" />
            <span>
              {identity?.isValidated ? `Identidade Validada (${identity.nif})` : '1. Validar Identidade'}
            </span>
          </button>

          {/* 2. Escolha da Grandeza / Âmbito */}
          {identity?.isValidated && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <button
                type="button"
                id="trail-step-scope"
                onClick={onGoToScope}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  currentScreen === 'scope'
                    ? 'bg-[#00828A] text-white shadow-2xs'
                    : grandezzaScope
                    ? 'bg-slate-100 text-slate-900 border border-slate-200 hover:bg-slate-200'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Compass className="w-3 h-3 text-[#E3067A]" />
                <span>
                  {grandezzaScope ? grandezzaScope.name.split('/')[0].trim() : '2. Grandeza / Âmbito'}
                </span>
              </button>
            </>
          )}

          {/* 3. Traversed Decision Steps (Only visited nodes) */}
          {trail.map((step, idx) => {
            const isLast = idx === trail.length - 1 && currentScreen === 'decision';
            return (
              <React.Fragment key={step.nodeId + idx}>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                <button
                  type="button"
                  title={`Voltar à decisão: ${step.question} (Resposta: ${step.answerChosen})`}
                  onClick={() => onJumpToStep(idx)}
                  className={`group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all cursor-pointer ${
                    isLast
                      ? 'bg-slate-100 text-slate-900 font-bold border border-slate-300 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <span className="font-bold">{step.area}</span>
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.2 rounded ${
                      step.answerChosen === 'SIM'
                        ? 'bg-[#8CB82A]/20 text-[#557218]'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {step.answerChosen}
                  </span>
                </button>
              </React.Fragment>
            );
          })}

          {/* 4. Terminal Outcome Indicator */}
          {currentScreen === 'outcome' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#8CB82A] text-white font-black text-xs shadow-2xs">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Procedimento Identificado</span>
              </span>
            </>
          )}
        </div>

        {/* Quick Back Action */}
        {(trail.length > 0 || currentScreen === 'scope' || currentScreen === 'outcome') && (
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Voltar 1 Passo</span>
          </button>
        )}
      </div>
    </div>
  );
};

