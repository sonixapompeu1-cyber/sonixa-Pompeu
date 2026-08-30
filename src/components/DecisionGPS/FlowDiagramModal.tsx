import React, { useState } from 'react';
import {
  X,
  Play,
  ArrowRight,
  ArrowDown,
  GitBranch,
  HelpCircle,
  ShieldCheck,
  Building,
  Briefcase,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  CheckCircle2,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { Flow, FlowNode, NodeType } from '../../types/flow';

interface FlowDiagramModalProps {
  flow: Flow;
  onClose: () => void;
  onInitiateGPS: (flowId: string) => void;
}

const NODE_TYPE_STYLES: Record<
  NodeType,
  { bg: string; border: string; text: string; label: string; badgeBg: string; badgeText: string }
> = {
  start: {
    bg: 'bg-emerald-50/80',
    border: 'border-emerald-500',
    text: 'text-emerald-950',
    label: 'INÍCIO DO FLUXO',
    badgeBg: 'bg-emerald-600',
    badgeText: 'text-white',
  },
  action: {
    bg: 'bg-sky-50/80',
    border: 'border-sky-500',
    text: 'text-sky-950',
    label: 'AÇÃO OPERACIONAL',
    badgeBg: 'bg-sky-600',
    badgeText: 'text-white',
  },
  decision: {
    bg: 'bg-amber-50/90',
    border: 'border-amber-500',
    text: 'text-amber-950',
    label: 'DECISÃO (SIM / NÃO)',
    badgeBg: 'bg-amber-600',
    badgeText: 'text-white',
  },
  question: {
    bg: 'bg-amber-50/90',
    border: 'border-amber-500',
    text: 'text-amber-950',
    label: 'PERGUNTA / VALIDAÇÃO',
    badgeBg: 'bg-amber-600',
    badgeText: 'text-white',
  },
  validation: {
    bg: 'bg-[#edf7f8]',
    border: 'border-[#00828A]',
    text: 'text-[#004f54]',
    label: 'VALIDAÇÃO DE DADOS',
    badgeBg: 'bg-[#00828A]',
    badgeText: 'text-white',
  },
  query: {
    bg: 'bg-cyan-50',
    border: 'border-[#00828A]',
    text: 'text-[#005f65]',
    label: 'CONSULTA DE SISTEMA',
    badgeBg: 'bg-[#00828A]',
    badgeText: 'text-white',
  },
  record: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-500',
    text: 'text-indigo-950',
    label: 'REGISTO SALESFORCE',
    badgeBg: 'bg-indigo-600',
    badgeText: 'text-white',
  },
  system: {
    bg: 'bg-purple-50',
    border: 'border-purple-500',
    text: 'text-purple-950',
    label: 'SISTEMA INTERNO',
    badgeBg: 'bg-purple-600',
    badgeText: 'text-white',
  },
  task: {
    bg: 'bg-[#fdf2f7]',
    border: 'border-[#E3067A]',
    text: 'text-[#850346]',
    label: 'TAREFA / PROCESSO',
    badgeBg: 'bg-[#E3067A]',
    badgeText: 'text-white',
  },
  routing: {
    bg: 'bg-teal-50',
    border: 'border-[#00828A]',
    text: 'text-[#004f54]',
    label: 'ENCAMINHAMENTO',
    badgeBg: 'bg-[#00828A]',
    badgeText: 'text-white',
  },
  alert: {
    bg: 'bg-rose-50',
    border: 'border-rose-500',
    text: 'text-rose-950',
    label: 'ALERTA / BLOQUEIO',
    badgeBg: 'bg-rose-600',
    badgeText: 'text-white',
  },
  exception: {
    bg: 'bg-rose-50',
    border: 'border-rose-500',
    text: 'text-rose-950',
    label: 'EXCEÇÃO',
    badgeBg: 'bg-rose-600',
    badgeText: 'text-white',
  },
  result: {
    bg: 'bg-emerald-50',
    border: 'border-[#8CB82A]',
    text: 'text-emerald-950',
    label: 'PROCEDIMENTO FINAL',
    badgeBg: 'bg-[#8CB82A]',
    badgeText: 'text-white',
  },
  end: {
    bg: 'bg-slate-100',
    border: 'border-slate-500',
    text: 'text-slate-900',
    label: 'FIM DE ATENDIMENTO',
    badgeBg: 'bg-slate-700',
    badgeText: 'text-white',
  },
};

export const FlowDiagramModal: React.FC<FlowDiagramModalProps> = ({
  flow,
  onClose,
  onInitiateGPS,
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedNodeIndex, setSelectedNodeIndex] = useState<number>(0);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.15, 1.4));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.15, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  const activeNode = flow.nodes[selectedNodeIndex] || flow.nodes[0];

  return (
    <div id="flow-diagram-modal-overlay" className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-5xl w-full h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white/20 text-white">
              {flow.code || `FLUXO ${flow.number || ''}`}
            </span>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8CB82A] block">
                MODO VER FLUXO — DIAGRAMA INSTITUCIONAL COMPLETO
              </span>
              <h2 className="text-base sm:text-lg font-black text-white truncate max-w-xl">
                {flow.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Zoom controls */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
                title="Diminuir Zoom"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono text-slate-300 min-w-[36px] text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
                title="Aumentar Zoom"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
                title="Repor Zoom"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Launch GPS Button */}
            <button
              type="button"
              onClick={() => onInitiateGPS(flow.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#00828A] hover:bg-[#006e75] text-white text-xs font-black shadow-xs transition-all cursor-pointer"
            >
              <span>INICIAR PERCURSO GPS</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: 2 Columns (Left: Flowchart diagram with boxes and arrows; Right: Selected Node details) */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Column: Visual Diagram */}
          <div className="flex-1 bg-slate-100/70 p-6 overflow-y-auto overflow-x-auto flex justify-center">
            <div
              className="w-full max-w-xl flex flex-col items-center space-y-3 transition-transform duration-150 py-4"
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center' }}
            >
              {flow.nodes.map((node, index) => {
                const isSelected = selectedNodeIndex === index;
                const style = NODE_TYPE_STYLES[node.type] || NODE_TYPE_STYLES.action;

                return (
                  <React.Fragment key={node.id}>
                    {/* Node Box */}
                    <div
                      onClick={() => setSelectedNodeIndex(index)}
                      className={`w-full p-4 rounded-xl border-2 transition-all cursor-pointer relative shadow-xs ${style.bg} ${
                        isSelected
                          ? 'border-[#00828A] ring-3 ring-[#00828A]/30 shadow-md scale-102'
                          : `${style.border} hover:border-slate-400 hover:shadow-sm`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`text-[9px] font-black uppercase px-2 py-0.5 rounded tracking-wider ${style.badgeBg} ${style.badgeText}`}
                        >
                          {style.label}
                        </span>

                        <span className="text-[10px] font-mono font-bold text-slate-500">
                          Nó {index + 1} de {flow.nodes.length}
                        </span>
                      </div>

                      <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                        {node.title}
                      </h4>

                      {/* Summary of What to do */}
                      <p className="text-[11px] text-slate-700 mt-1 line-clamp-2 leading-relaxed">
                        {node.whatToDo}
                      </p>

                      {/* Decision branches in box */}
                      {node.decision && (
                        <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-black uppercase text-slate-500">Decisão:</span>
                          {node.decision.options.map((opt) => (
                            <span
                              key={opt.id}
                              className="text-[10px] font-black px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-800"
                            >
                              {opt.label} →
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Arrow to Next Node */}
                    {index < flow.nodes.length - 1 && (
                      <div className="flex flex-col items-center py-0.5">
                        <div className="w-0.5 h-3 bg-slate-400" />
                        <ArrowDown className="w-4 h-4 text-slate-500" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Right Column: Node Details Inspector */}
          <div className="w-full lg:w-96 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-5 overflow-y-auto space-y-4 shrink-0 shadow-xs">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                Detalhes do Nó Selecionado
              </span>
              <h3 className="text-base font-black text-slate-900 mt-0.5">
                {activeNode.title}
              </h3>
            </div>

            {/* What to do */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#00828A] block">
                Procedimento / O que fazer:
              </span>
              <p className="text-xs font-bold text-slate-900 leading-relaxed">
                {activeNode.whatToDo}
              </p>
            </div>

            {/* Decision options if any */}
            {activeNode.decision && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block">
                  Ramificações de Decisão:
                </span>
                <div className="space-y-1.5">
                  {activeNode.decision.options.map((opt) => (
                    <div
                      key={opt.id}
                      className="p-2 rounded-lg bg-white border border-amber-200 text-xs font-bold text-slate-900 flex items-center justify-between"
                    >
                      <span>{opt.label}</span>
                      <span className="text-[10px] text-amber-700 font-mono">
                        {opt.action || 'Avançar nó'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Attention Rule if any */}
            {activeNode.attention && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
                <div className="flex items-center gap-1.5 font-black text-rose-950">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  <span>Atenção:</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  <strong>Condição: </strong>{activeNode.attention.condition}
                </p>
                <p className="text-[11px] leading-relaxed">
                  <strong>Procedimento: </strong>{activeNode.attention.procedureToFollow}
                </p>
              </div>
            )}

            {/* Operational Attributes */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-400 font-bold block text-[10px]">Nível do Caso:</span>
                <span className="font-black text-slate-900">{flow.caseLevel || 'Fração'}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-400 font-bold block text-[10px]">Fila Salesforce:</span>
                <span className="font-black text-slate-900 truncate block">{flow.queue || 'Fila de Adjuntos'}</span>
              </div>
            </div>

            {/* Action to Launch GPS */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onInitiateGPS(flow.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#00828A] hover:bg-[#006e75] text-white text-xs font-black shadow-sm transition-all cursor-pointer active:scale-98"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>INICIAR ESTE PERCURSO NO GPS OPERACIONAL</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
