import React from 'react';
import { Check, ArrowDown, MapPin, Clock, FileText, CheckCircle2, User, PhoneCall } from 'lucide-react';
import { CallSession, Flow, Area, Topic } from '../../types/flow';

interface CallTrailProps {
  session: CallSession;
  currentFlow?: Flow;
  currentArea?: Area;
  currentTopic?: Topic;
}

export const CallTrail: React.FC<CallTrailProps> = ({
  session,
  currentFlow,
  currentArea,
  currentTopic,
}) => {
  return (
    <div id="call-trail-panel" className="bg-white rounded-xl border border-slate-200 flex flex-col shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <h3 className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#E3067A]" />
          <span>HISTÓRICO DO PERCURSO</span>
        </h3>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
          {session.historyTrail.length + 2} ETAPAS
        </span>
      </div>

      {/* Trail List */}
      <div className="p-4 space-y-3.5 flex-1 overflow-y-auto max-h-[calc(100vh-280px)]">
        {/* 1. Atendimento Inicial */}
        <div className="flex items-start gap-3">
          <div className="w-5 h-5 rounded-full bg-[#8CB82A] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
            <Check className="w-3 h-3" />
          </div>
          <div className="text-xs min-w-0">
            <span className="font-bold text-slate-800 block leading-tight">1. Acolhimento Inicial</span>
            <span className="text-[11px] text-slate-500 truncate block">Frase institucional transmitida</span>
          </div>
        </div>

        {/* 2. Validação RGPD */}
        <div className="flex items-start gap-3">
          <div
            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-white shadow-xs ${
              session.rgpd.status === 'validated'
                ? 'bg-[#8CB82A]'
                : session.rgpd.status === 'failed'
                ? 'bg-rose-500'
                : 'bg-slate-300'
            }`}
          >
            {session.rgpd.status === 'validated' ? (
              <Check className="w-3 h-3" />
            ) : (
              <span className="text-[10px] font-bold">2</span>
            )}
          </div>
          <div className="text-xs min-w-0">
            <span className="font-bold text-slate-800 block leading-tight">2. Validação de Segurança</span>
            <span className={`text-[11px] font-medium truncate block ${
              session.rgpd.status === 'validated'
                ? 'text-[#557218]'
                : session.rgpd.status === 'failed'
                ? 'text-rose-600'
                : 'text-slate-500'
            }`}>
              {session.rgpd.status === 'validated'
                ? 'RGPD Validado (OK)'
                : session.rgpd.status === 'failed'
                ? 'Acesso Geral (Sem RGPD)'
                : 'Em validação...'}
            </span>
          </div>
        </div>

        {/* 3. Área Selecionada */}
        {currentArea && (
          <div className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-[#00828A] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <Check className="w-3 h-3" />
            </div>
            <div className="text-xs min-w-0">
              <span className="font-bold text-slate-800 block leading-tight">3. Tema Selecionado</span>
              <span className="text-[11px] text-[#00828A] font-semibold truncate block">{currentArea.name}</span>
            </div>
          </div>
        )}

        {/* 4. Assunto / Procedimento */}
        {currentTopic && (
          <div className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-[#E3067A] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <Check className="w-3 h-3" />
            </div>
            <div className="text-xs min-w-0">
              <span className="font-bold text-slate-800 block leading-tight">4. Procedimento Ativo</span>
              <span className="text-[11px] text-slate-700 font-semibold truncate block">{currentTopic.title}</span>
            </div>
          </div>
        )}

        {/* 5. Execution Steps Trail */}
        {session.historyTrail.map((step, idx) => (
          <div key={step.nodeId + idx} className="flex items-start gap-2.5 pl-2 border-l-2 border-[#E3067A]/40 ml-2.5">
            <div className="w-4 h-4 rounded-full bg-[#E3067A] text-white flex items-center justify-center shrink-0 text-[9px] font-bold mt-0.5">
              {idx + 1}
            </div>
            <div className="text-xs min-w-0">
              <span className="font-bold text-slate-800 block leading-tight">{step.nodeTitle}</span>
              {step.decisionTaken && (
                <span className="inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                  Decisão: {step.decisionTaken}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Live Info Card */}
      <div className="p-3.5 bg-slate-50 border-t border-slate-100 text-xs">
        <div className="flex items-center justify-between text-slate-700 font-semibold mb-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800">Linha Ativa</span>
          </div>
          {session.citizenName && (
            <span className="text-[11px] text-slate-500 truncate max-w-[110px]">{session.citizenName}</span>
          )}
        </div>
        {session.citizenAddress && (
          <p className="text-[11px] text-slate-500 truncate mt-0.5 font-medium">
            📍 {session.citizenAddress}
          </p>
        )}
      </div>
    </div>
  );
};

