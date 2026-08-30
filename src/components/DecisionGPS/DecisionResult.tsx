import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  RotateCcw,
  ArrowLeft,
  Building,
  Briefcase,
  Layers,
  FileText,
  AlertTriangle,
  Send,
  Compass,
  FileCheck
} from 'lucide-react';
import { DecisionNode, DecisionTrailStep } from '../../types/decisionTree';

interface DecisionResultProps {
  outcomeNode: DecisionNode;
  trail: DecisionTrailStep[];
  onRestart: () => void;
  onGoBack: () => void;
}

export const DecisionResult: React.FC<DecisionResultProps> = ({
  outcomeNode,
  trail,
  onRestart,
  onGoBack,
}) => {
  const [copied, setCopied] = useState(false);
  const log = outcomeNode.interactionLog;

  const handleCopyModel = () => {
    if (!log) return;
    const textToCopy = `ASSUNTO – MOTIVO: ${log.assuntoMotivo}
CANAL: ${log.canal}
TIPO: ${log.tipoInteracao}
DETALHE: ${log.detalheInteracao}
MOTIVO: ${log.motivoInteracao}
NÍVEL: ${log.caseLevel || 'Fração'}
FILA: ${log.queue || 'Fila de Adjuntos'}
DIREÇÃO: ${log.department || 'Direção de Gestão do Património Municipal'}
COMENTÁRIOS: ${log.comentarios}`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div id="decision-result-container" className="max-w-4xl mx-auto space-y-6 px-4">
      {/* 1. Percurso Identificado & Flow Header */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-[#8CB82A]/15 text-[#557218] text-xs font-black uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#8CB82A]" />
                Percurso Identificado com Sucesso
              </span>
              <span className="text-xs font-bold text-slate-400">
                • {outcomeNode.area}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
              {outcomeNode.flowNumber ? `Fluxo ${outcomeNode.flowNumber} — ` : ''}
              {outcomeNode.subarea || outcomeNode.area}
            </h1>
            {outcomeNode.flowCode && (
              <span className="inline-block mt-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                {outcomeNode.flowCode}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onGoBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Modificar Última Decisão</span>
            </button>

            <button
              type="button"
              id="btn-restart-gps"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#00828A] hover:bg-[#006e75] text-white shadow-xs transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Novo Atendimento</span>
            </button>
          </div>
        </div>

        {/* Percurso Realizado Trail Display */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">
            PERCURSO REALIZADO
          </span>
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-bold text-slate-700">Início</span>
            {trail.map((step, idx) => (
              <React.Fragment key={step.nodeId + idx}>
                <span className="text-slate-300 font-bold">→</span>
                <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold text-slate-800">
                  {step.area}
                  <strong className={`ml-1 ${step.answerChosen === 'SIM' ? 'text-[#8CB82A]' : 'text-slate-600'}`}>
                    ({step.answerChosen})
                  </strong>
                </span>
              </React.Fragment>
            ))}
            <span className="text-slate-300 font-bold">→</span>
            <span className="px-2.5 py-0.5 rounded bg-[#00828A] text-white font-black">
              Procedimento Final
            </span>
          </div>
        </div>
      </div>

      {/* 2. Próximo Passo - Ação Imediata do Técnico */}
      <div className="bg-[#edf7f8] rounded-2xl p-6 md:p-7 border border-[#00828A]/30 space-y-3">
        <div className="flex items-center gap-2 text-[#00828A]">
          <Compass className="w-5 h-5" />
          <h2 className="text-sm font-black uppercase tracking-wider">
            PRÓXIMO PASSO (AÇÃO A EXECUTAR)
          </h2>
        </div>
        <p className="text-base md:text-lg font-bold text-slate-900 leading-relaxed">
          {outcomeNode.action || 'Proceder ao registo de interação no Salesforce e fornecer o número de caso ao munícipe.'}
        </p>
        {outcomeNode.nextProcedure && (
          <div className="pt-2 text-xs text-slate-700 border-t border-[#00828A]/20">
            <strong>Instrução subsequente: </strong>
            {outcomeNode.nextProcedure}
          </div>
        )}
      </div>

      {/* 3. Registo de Interação (Salesforce) */}
      {log && (
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#E3067A] block">
                CAMPOS OBRIGATÓRIOS DO SISTEMA
              </span>
              <h3 className="text-lg font-black text-slate-900">
                Registo de Interação no Salesforce
              </h3>
            </div>

            <button
              type="button"
              id="btn-copy-interaction-model"
              onClick={handleCopyModel}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-[#E3067A] hover:bg-[#c40467] text-white shadow-xs transition-all cursor-pointer active:scale-95"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copiado para a Área de Transferência!' : 'COPIAR REGISTO'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Assunto - Motivo */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Assunto – Motivo
                </span>
                <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-[#E3067A]/15 text-[#E3067A]">
                  Obrigatório *
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900">
                {log.assuntoMotivo}
              </p>
            </div>

            {/* Canal */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Canal
                </span>
                <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-[#E3067A]/15 text-[#E3067A]">
                  Obrigatório *
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900">
                {log.canal}
              </p>
            </div>

            {/* Tipo de Interação */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Tipo de Interação
                </span>
                <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-[#E3067A]/15 text-[#E3067A]">
                  Obrigatório *
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900">
                {log.tipoInteracao}
              </p>
            </div>

            {/* Detalhe da Interação */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Detalhe da Interação
                </span>
                <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-[#E3067A]/15 text-[#E3067A]">
                  Obrigatório *
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900">
                {log.detalheInteracao}
              </p>
            </div>

            {/* Motivo da Interação */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 md:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Motivo da Interação
                </span>
                <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-[#E3067A]/15 text-[#E3067A]">
                  Obrigatório *
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900">
                {log.motivoInteracao}
              </p>
            </div>

            {/* Comentários / Template */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 md:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Comentários
                </span>
                <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-[#E3067A]/15 text-[#E3067A]">
                  Obrigatório *
                </span>
              </div>
              <p className="text-xs font-medium text-slate-800 leading-relaxed font-mono bg-white p-2.5 rounded border border-slate-200">
                {log.comentarios}
              </p>
            </div>
          </div>

          {/* Operational Attributes Badges */}
          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
            {log.caseLevel && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                <Building className="w-3.5 h-3.5 text-amber-700" />
                <span>Nível do Caso: <strong>{log.caseLevel}</strong></span>
              </div>
            )}

            {log.queue && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#fdf2f7] border border-[#E3067A]/20 text-[#E3067A] font-bold">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Fila: <strong>{log.queue}</strong></span>
              </div>
            )}

            {log.department && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-bold">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span>Direção: <strong>{log.department}</strong></span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Documentação Necessária & Observações */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Documentação Necessária */}
        {outcomeNode.necessaryDocumentation && outcomeNode.necessaryDocumentation.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#00828A] flex items-center gap-1.5">
              <FileCheck className="w-4 h-4" />
              Documentação Necessária
            </span>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {outcomeNode.necessaryDocumentation.map((doc, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00828A] mt-1.5 shrink-0" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Observações Operacionais */}
        {outcomeNode.observations && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Observações e Regras
            </span>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {outcomeNode.observations}
            </p>
          </div>
        )}
      </div>

      {/* Final Reset Button */}
      <div className="pt-2 text-center">
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition-all cursor-pointer active:scale-98"
        >
          <RotateCcw className="w-4 h-4 text-[#8CB82A]" />
          <span>Concluir e Iniciar Novo Atendimento</span>
        </button>
      </div>
    </div>
  );
};
