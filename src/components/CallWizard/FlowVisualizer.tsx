import React, { useState } from 'react';
import {
  Play,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowDown,
  Building,
  Users,
  Briefcase,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  GitBranch,
  ShieldCheck,
  Send
} from 'lucide-react';
import { Flow, FlowNode, NodeType } from '../../types/flow';

interface FlowVisualizerProps {
  flow: Flow;
  currentNodeId: string;
  completedNodeIds: string[];
  onSelectNode: (nodeId: string) => void;
}

const NODE_TYPE_STYLES: Record<
  NodeType,
  { bg: string; border: string; text: string; icon: React.ReactNode; label: string }
> = {
  start: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-500',
    text: 'text-emerald-900',
    icon: <Play className="w-4 h-4 text-emerald-600" />,
    label: 'INÍCIO',
  },
  action: {
    bg: 'bg-sky-50',
    border: 'border-sky-500',
    text: 'text-sky-900',
    icon: <Layers className="w-4 h-4 text-sky-600" />,
    label: 'AÇÃO',
  },
  decision: {
    bg: 'bg-amber-50',
    border: 'border-amber-500',
    text: 'text-amber-900',
    icon: <GitBranch className="w-4 h-4 text-amber-600" />,
    label: 'DECISÃO',
  },
  question: {
    bg: 'bg-amber-50',
    border: 'border-amber-500',
    text: 'text-amber-900',
    icon: <HelpCircle className="w-4 h-4 text-amber-600" />,
    label: 'PERGUNTA',
  },
  validation: {
    bg: 'bg-emerald-50',
    border: 'border-[#8CB82A]',
    text: 'text-[#445b13]',
    icon: <ShieldCheck className="w-4 h-4 text-[#8CB82A]" />,
    label: 'VALIDAÇÃO',
  },
  query: {
    bg: 'bg-cyan-50',
    border: 'border-[#00828A]',
    text: 'text-[#005f65]',
    icon: <Layers className="w-4 h-4 text-[#00828A]" />,
    label: 'CONSULTA',
  },
  record: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-500',
    text: 'text-indigo-900',
    icon: <Briefcase className="w-4 h-4 text-indigo-600" />,
    label: 'REGISTO',
  },
  system: {
    bg: 'bg-purple-50',
    border: 'border-purple-500',
    text: 'text-purple-900',
    icon: <Building className="w-4 h-4 text-purple-600" />,
    label: 'SISTEMA',
  },
  task: {
    bg: 'bg-pink-50',
    border: 'border-[#E3067A]',
    text: 'text-[#9c0253]',
    icon: <Briefcase className="w-4 h-4 text-[#E3067A]" />,
    label: 'TAREFA',
  },
  routing: {
    bg: 'bg-teal-50',
    border: 'border-[#00828A]',
    text: 'text-[#004f54]',
    icon: <Send className="w-4 h-4 text-[#00828A]" />,
    label: 'ENCAMINHAMENTO',
  },
  alert: {
    bg: 'bg-amber-50',
    border: 'border-amber-500',
    text: 'text-amber-900',
    icon: <AlertTriangle className="w-4 h-4 text-amber-600" />,
    label: 'ALERTA',
  },
  exception: {
    bg: 'bg-rose-50',
    border: 'border-rose-500',
    text: 'text-rose-900',
    icon: <AlertTriangle className="w-4 h-4 text-rose-600" />,
    label: 'EXCEÇÃO',
  },
  result: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-600',
    text: 'text-emerald-950',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
    label: 'RESULTADO / FIM',
  },
  end: {
    bg: 'bg-slate-100',
    border: 'border-slate-500',
    text: 'text-slate-900',
    icon: <CheckCircle2 className="w-4 h-4 text-slate-700" />,
    label: 'FIM',
  },
};

export const FlowVisualizer: React.FC<FlowVisualizerProps> = ({
  flow,
  currentNodeId,
  completedNodeIds,
  onSelectNode,
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.15, 1.6));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.15, 0.7));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <div id="flow-visualizer-container" className="bg-slate-900 rounded-xl p-4 md:p-5 text-white border border-slate-800 shadow-lg space-y-3">
      {/* Visualizer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8CB82A]">Diagrama Operacional</span>
          <h3 className="text-base font-black text-white">{flow.title}</h3>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-700 transition-colors cursor-pointer"
            title="Diminuir Zoom"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-mono text-slate-300 min-w-[40px] text-center">
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-700 transition-colors cursor-pointer"
            title="Aumentar Zoom"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-700 transition-colors cursor-pointer"
            title="Repor Zoom"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Nodes Graph Flow Container */}
      <div className="overflow-x-auto overflow-y-hidden py-6 px-3 flex justify-center">
        <div
          className="flex flex-col items-center space-y-4 min-w-[300px] max-w-xl transition-transform duration-200"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center' }}
        >
          {flow.nodes.map((node, index) => {
            const isCurrent = node.id === currentNodeId;
            const isCompleted = completedNodeIds.includes(node.id);
            const style = NODE_TYPE_STYLES[node.type] || NODE_TYPE_STYLES.action;

            return (
              <React.Fragment key={node.id}>
                {/* Node Box */}
                <div
                  id={`diagram-node-${node.id}`}
                  onClick={() => onSelectNode(node.id)}
                  className={`w-full p-3.5 rounded-lg border-2 transition-all cursor-pointer relative group ${
                    isCurrent
                      ? 'bg-[#E3067A] text-white border-white shadow-md ring-2 ring-[#E3067A]/40 scale-102 z-10'
                      : isCompleted
                      ? 'bg-[#8CB82A] text-white border-white/60 shadow-xs opacity-90'
                      : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {/* Top Badge */}
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded tracking-wide ${
                        isCurrent || isCompleted
                          ? 'bg-black/30 text-white'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {style.label}
                    </span>

                    <span className="text-[9px] font-mono opacity-70">Passo {index + 1}</span>
                  </div>

                  <h4 className="text-xs md:text-sm font-bold leading-snug">{node.title}</h4>

                  {node.whereToCreateCase && (
                    <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.2 rounded bg-black/20">
                      <span>Nível: {node.whereToCreateCase}</span>
                    </div>
                  )}

                  {/* Decision Options Preview in Diagram */}
                  {node.decision && (
                    <div className="mt-2 pt-1.5 border-t border-white/20 flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold">Decisão:</span>
                      {node.decision.options.map((opt) => (
                        <span
                          key={opt.id}
                          className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-white/20"
                        >
                          {opt.label}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Routing Target Preview */}
                  {node.routing && (
                    <div className="mt-1.5 text-[10px] font-semibold text-white/90">
                      → Destino: {node.routing.destination} ({node.routing.status})
                    </div>
                  )}
                </div>

                {/* Flow Connector Arrow */}
                {index < flow.nodes.length - 1 && (
                  <div className="flex flex-col items-center">
                    <div className="w-0.5 h-4 bg-slate-700" />
                    <ArrowDown className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
