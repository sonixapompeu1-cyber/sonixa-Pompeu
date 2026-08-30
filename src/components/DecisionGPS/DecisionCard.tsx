import React from 'react';
import { CheckCircle, XCircle, ArrowLeft, HelpCircle, Compass, Sparkles } from 'lucide-react';
import { DecisionNode } from '../../types/decisionTree';

interface DecisionCardProps {
  node: DecisionNode;
  stepNumber: number;
  totalStepsInPath: number;
  canGoBack: boolean;
  onAnswer: (choice: 'SIM' | 'NÃO' | string, targetNodeId: string) => void;
  onGoBack: () => void;
}

export const DecisionCard: React.FC<DecisionCardProps> = ({
  node,
  stepNumber,
  totalStepsInPath,
  canGoBack,
  onAnswer,
  onGoBack,
}) => {
  const isCustom = Boolean(node.customOptions && node.customOptions.length > 0);

  return (
    <div id="decision-central-card-wrapper" className="max-w-2xl mx-auto w-full px-4">
      {/* Central Decision Box */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/90 overflow-hidden transition-all duration-300">
        {/* Card Header */}
        <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-[#00828A]/10 text-[#00828A]">
              {node.decisionCode || `DECISÃO ${stepNumber < 10 ? '0' + stepNumber : stepNumber}`}
            </span>
            {node.area && (
              <span className="text-xs font-bold text-slate-500">
                • {node.area} {node.subarea ? `(${node.subarea})` : ''}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
            <Compass className="w-3.5 h-3.5 text-[#E3067A]" />
            <span>Navegação Operacional</span>
          </div>
        </div>

        {/* Question Content */}
        <div className="p-7 sm:p-9 text-center space-y-6">
          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug tracking-tight">
              {node.question}
            </h2>

            {node.contextHint && (
              <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
                {node.contextHint}
              </p>
            )}
          </div>

          {/* Decision Buttons (SIM / NÃO) */}
          {!isCustom ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto pt-2">
              {/* SIM Button */}
              <button
                type="button"
                id="btn-decision-sim"
                onClick={() => onAnswer('SIM', node.yesTargetNodeId)}
                className="group relative flex flex-col items-center justify-center p-5 rounded-xl border-2 border-[#8CB82A] bg-[#f7faf0] hover:bg-[#8CB82A] text-slate-900 hover:text-white transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer active:scale-98"
              >
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="w-5 h-5 text-[#8CB82A] group-hover:text-white transition-colors" />
                  <span className="text-lg font-black tracking-wide">
                    {node.yesLabel || 'SIM'}
                  </span>
                </div>
                {node.yesDescription && (
                  <span className="text-xs text-slate-600 group-hover:text-white/90 text-center font-medium leading-tight">
                    {node.yesDescription}
                  </span>
                )}
              </button>

              {/* NÃO Button */}
              <button
                type="button"
                id="btn-decision-nao"
                onClick={() => onAnswer('NÃO', node.noTargetNodeId)}
                className="group relative flex flex-col items-center justify-center p-5 rounded-xl border-2 border-slate-300 bg-slate-50 hover:bg-slate-800 text-slate-900 hover:text-white transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer active:scale-98"
              >
                <div className="flex items-center gap-2 mb-1">
                  <XCircle className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
                  <span className="text-lg font-black tracking-wide">
                    {node.noLabel || 'NÃO'}
                  </span>
                </div>
                {node.noDescription && (
                  <span className="text-xs text-slate-600 group-hover:text-white/90 text-center font-medium leading-tight">
                    {node.noDescription}
                  </span>
                )}
              </button>
            </div>
          ) : (
            /* Custom multi-branch options */
            <div className="grid grid-cols-1 gap-3 max-w-lg mx-auto pt-2">
              {node.customOptions?.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onAnswer(opt.label, opt.targetNodeId)}
                  className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-[#E3067A] bg-slate-50 hover:bg-[#fdf2f7] transition-all text-left cursor-pointer group"
                >
                  <div>
                    <span className="text-sm font-black text-slate-900 group-hover:text-[#E3067A] block">
                      {opt.label}
                    </span>
                    {opt.description && (
                      <span className="text-xs text-slate-500 block mt-0.5">
                        {opt.description}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-[#E3067A] opacity-0 group-hover:opacity-100 transition-opacity">
                    Escolher →
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Footer with Back Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              type="button"
              id="btn-back-previous-decision"
              onClick={onGoBack}
              disabled={!canGoBack}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold transition-colors cursor-pointer ${
                canGoBack
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-300 cursor-not-allowed'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar à decisão anterior</span>
            </button>

            <span className="text-[11px] font-medium text-slate-400">
              Passo {stepNumber}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
