import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Building,
  Users,
  Briefcase,
  Layers,
  Send,
  Eye,
  GraduationCap,
  Sparkles,
  ClipboardList,
  Search,
  FileCheck,
  ShieldCheck,
  ChevronRight,
  CornerDownRight,
  RotateCcw
} from 'lucide-react';
import { Flow, FlowNode, CallSession, DecisionOption } from '../../types/flow';
import { FlowVisualizer } from './FlowVisualizer';

interface FlowRunnerProps {
  flow: Flow;
  session: CallSession;
  onAdvanceNode: (nextNodeId: string, decisionTaken?: string) => void;
  onBackToPreviousNode: () => void;
  onBackToTopics: () => void;
  onRestartCall: () => void;
  onToggleTrainingMode: () => void;
}

export const FlowRunner: React.FC<FlowRunnerProps> = ({
  flow,
  session,
  onAdvanceNode,
  onBackToPreviousNode,
  onBackToTopics,
  onRestartCall,
  onToggleTrainingMode,
}) => {
  const [viewMode, setViewMode] = useState<'guided' | 'diagram'>(session.viewMode || 'guided');

  // Locate current node or fallback to start node
  const currentNodeId = session.currentNodeId || flow.startNodeId;
  const currentNodeIndex = flow.nodes.findIndex((n) => n.id === currentNodeId);
  const currentNode: FlowNode = flow.nodes[currentNodeIndex] || flow.nodes[0];

  const totalSteps = flow.nodes.length;
  const stepNumber = currentNodeIndex >= 0 ? currentNodeIndex + 1 : 1;

  const completedNodeIds = session.historyTrail.map((h) => h.nodeId);
  const isLastStep = currentNode.type === 'result' || currentNode.type === 'end' || (!currentNode.nextNodeId && (!currentNode.decision || currentNode.decision.options.length === 0));

  const handleDecision = (option: DecisionOption) => {
    onAdvanceNode(option.targetNodeId, option.label);
  };

  const handleLinearNext = () => {
    if (currentNode.nextNodeId) {
      onAdvanceNode(currentNode.nextNodeId);
    }
  };

  return (
    <div id="flow-runner-container" className="max-w-5xl mx-auto space-y-4">
      {/* Top Breadcrumb & Switcher */}
      <div className="bg-white rounded-xl p-4 md:p-5 shadow-xs border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex-wrap">
              <span>Tema</span>
              <ChevronRight className="w-3 h-3" />
              <span>{flow.areaName}</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-[#E3067A]">{flow.topicTitle}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg md:text-xl font-black text-slate-900 leading-tight">
                {flow.title}
              </h2>
              {flow.code && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                  {flow.code}
                </span>
              )}
            </div>
          </div>

          {/* Action buttons & mode switcher */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              id="toggle-view-mode-button"
              onClick={() => setViewMode(viewMode === 'guided' ? 'diagram' : 'guided')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'diagram'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{viewMode === 'guided' ? 'VER FLUXO' : 'SEGUIR PROCEDIMENTO'}</span>
            </button>

            <button
              type="button"
              id="toggle-training-mode-button"
              onClick={onToggleTrainingMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                session.trainingMode
                  ? 'bg-[#8CB82A] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Modo Formação {session.trainingMode ? 'ATIVO' : 'DESATIVO'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToTopics}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar</span>
            </button>
          </div>
        </div>

        {/* Step Progress Bar */}
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <span className="px-2 py-0.5 rounded bg-[#fdf2f7] text-[#E3067A] text-[10px] font-black uppercase">
              PASSO {stepNumber} DE {totalSteps}
            </span>
            <span className="truncate max-w-xs text-xs">{currentNode.title}</span>
          </div>

          <div className="flex-1 max-w-xs hidden sm:block">
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#E3067A] transition-all duration-300"
                style={{ width: `${(stepNumber / totalSteps) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Mode Rendering: Diagram View or Guided GPS View */}
      {viewMode === 'diagram' ? (
        <FlowVisualizer
          flow={flow}
          currentNodeId={currentNode.id}
          completedNodeIds={completedNodeIds}
          onSelectNode={(nodeId) => onAdvanceNode(nodeId, 'Seleção no diagrama')}
        />
      ) : (
        <div id="guided-procedure-view" className="space-y-4">
          {/* Current Node Primary Card */}
          <div className="bg-white rounded-xl p-5 md:p-6 shadow-xs border border-slate-200 space-y-4">
            {/* Step Banner */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#fdf2f7] text-[#E3067A] mb-1.5">
                  Etapa Operacional Atual
                </span>
                <h3 className="text-lg md:text-xl font-black text-slate-900 leading-snug">
                  {currentNode.title}
                </h3>
                {currentNode.description && (
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {currentNode.description}
                  </p>
                )}
              </div>

              {/* Salesforce State Badge (Secção 24) */}
              {currentNode.caseStatus && (
                <div className="shrink-0 text-right bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                    Estado do Caso
                  </span>
                  <span className="text-xs font-black px-2 py-0.5 rounded bg-[#00828A] text-white inline-block mt-0.5">
                    {currentNode.caseStatus}
                  </span>
                </div>
              )}
            </div>

            {/* OPERATIONAL INFORMATION BLOCKS (Secção 21) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* 🎯 OBJETIVO */}
              {currentNode.objective && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#00828A] flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Objetivo
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {currentNode.objective}
                  </p>
                </div>
              )}

              {/* 📋 O QUE FAZER */}
              {currentNode.whatToDo && (
                <div className="p-3.5 rounded-lg bg-[#edf7f8] border border-[#00828A]/30">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#00828A] flex items-center gap-1.5 mb-1">
                    <ClipboardList className="w-3.5 h-3.5" /> O Que Fazer
                  </span>
                  <p className="text-xs text-slate-800 leading-relaxed font-medium">
                    {currentNode.whatToDo}
                  </p>
                </div>
              )}

              {/* 🔍 O QUE CONSULTAR */}
              {currentNode.whatToConsult && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-1">
                    <Search className="w-3.5 h-3.5 text-slate-400" /> O Que Consultar
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {currentNode.whatToConsult}
                  </p>
                </div>
              )}

              {/* 📝 O QUE REGISTAR */}
              {currentNode.whatToRecord && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-1">
                    <FileCheck className="w-3.5 h-3.5 text-slate-400" /> O Que Registar no Caso
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {currentNode.whatToRecord}
                  </p>
                </div>
              )}
            </div>

            {/* 🏢 ONDE CRIAR O CASO? - REGRAS ESPECÍFICAS DE ATIVO / FRAÇÃO / EDIFÍCIO (Secção 22) */}
            {currentNode.whereToCreateCase && (
              <div id="case-level-rule-box" className="p-3.5 rounded-lg bg-amber-50 border border-amber-300">
                <div className="flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-amber-700" />
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-amber-900">
                    Onde Criar o Caso no Salesforce?
                  </h4>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded text-xs font-black bg-amber-600 text-white shadow-xs">
                    {currentNode.whereToCreateCase.toUpperCase()}
                  </span>
                  <span className="text-xs text-amber-900 font-medium">
                    {currentNode.whereToCreateCase === 'Edifício'
                      ? 'Situações comuns ao edifício devem ser registadas obrigatoriamente no ativo Edifício.'
                      : currentNode.whereToCreateCase === 'Fração'
                      ? 'Situações individuais da habitação/loja/garagem devem ser registadas diretamente na Fração.'
                      : 'Registar conforme o nível estrutural indicado.'}
                  </span>
                </div>
              </div>
            )}

            {/* ⚡ CRIAR TAREFA & FILAS (Secção 25) */}
            {currentNode.createTask && (
              <div id="create-task-box" className="p-3.5 rounded-lg bg-[#fdf2f7] border border-[#E3067A]/30 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#E3067A] flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5" /> Criar Tarefa Operacional
                  </span>
                  {currentNode.createTask.priority && (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#E3067A] text-white">
                      Prioridade: {currentNode.createTask.priority}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500 font-medium block text-[11px]">Fila de Atribuição:</span>
                    <strong className="text-slate-900 font-bold">
                      {currentNode.createTask.queue}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium block text-[11px]">Objetivo da Tarefa:</span>
                    <span className="text-slate-800 font-medium">{currentNode.createTask.objective}</span>
                  </div>
                </div>
                {currentNode.createTask.infoToInclude && (
                  <div className="pt-1.5 text-xs text-slate-600 border-t border-[#E3067A]/20">
                    <strong className="font-semibold">Informação a incluir: </strong>
                    {currentNode.createTask.infoToInclude}
                  </div>
                )}
              </div>
            )}

            {/* ↗ ENCAMINHAR PARA GIL (Secção 23) */}
            {currentNode.routing && (
              <div
                id="routing-gil-box"
                className={`p-3.5 rounded-lg border space-y-1.5 ${
                  currentNode.routing.isGil
                    ? 'bg-[#edf7f8] border-[#00828A]'
                    : 'bg-slate-50 border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#00828A] flex items-center gap-1.5">
                    <Send className="w-3.5 h-3.5" />
                    {currentNode.routing.isGil ? 'ENCAMINHAR PARA O GIL' : 'ENCAMINHAMENTO'}
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-[#00828A] text-white">
                    Estado: {currentNode.routing.status || 'Tratamento'}
                  </span>
                </div>
                <div className="text-xs text-slate-800 font-medium">
                  <strong>Destino: </strong> {currentNode.routing.destination}
                </div>
                {currentNode.routing.necessaryActions && (
                  <div className="text-xs text-slate-700">
                    <strong>Ações necessárias: </strong> {currentNode.routing.necessaryActions}
                  </div>
                )}
              </div>
            )}

            {/* ⚠ ATENÇÃO / EXCEÇÃO DESTACADA (Secção 27) */}
            {currentNode.attention && (
              <div id="attention-exception-box" className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 space-y-1.5">
                <div className="flex items-center gap-1.5 text-rose-800">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <h4 className="text-[11px] font-black uppercase tracking-wider">
                    ⚠ ATENÇÃO / CONDIÇÃO DE EXCEÇÃO
                  </h4>
                </div>
                <p className="text-xs font-bold text-rose-950">
                  {currentNode.attention.condition}
                </p>
                <div className="p-2.5 bg-white rounded border border-rose-200 text-xs text-rose-900 leading-relaxed font-medium">
                  <strong>Neste caso seguir: </strong>
                  {currentNode.attention.procedureToFollow}
                </div>
              </div>
            )}

            {/* 🎓 MODO FORMAÇÃO - REGRAS PEDAGÓGICAS (Secção 31) */}
            {session.trainingMode && currentNode.training && (
              <div id="training-mode-insight-box" className="p-3.5 rounded-lg bg-emerald-50 border border-[#8CB82A] space-y-2">
                <div className="flex items-center gap-1.5 text-[#445b13]">
                  <GraduationCap className="w-4 h-4 text-[#8CB82A]" />
                  <h4 className="text-[11px] font-black uppercase tracking-wider">
                    Modo Formação: Justificação & Boas Práticas
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-800">
                  <div className="p-2 bg-white rounded border border-emerald-200">
                    <strong className="text-[#445b13] block mb-0.5 text-[11px]">Porque é necessário este passo?</strong>
                    <span>{currentNode.training.whyNeeded}</span>
                  </div>
                  <div className="p-2 bg-white rounded border border-emerald-200">
                    <strong className="text-[#445b13] block mb-0.5 text-[11px]">Qual é a regra institucional?</strong>
                    <span>{currentNode.training.rule}</span>
                  </div>
                  {currentNode.training.commonError && (
                    <div className="p-2 bg-white rounded border border-rose-200">
                      <strong className="text-rose-700 block mb-0.5 text-[11px]">Erro frequente a evitar:</strong>
                      <span>{currentNode.training.commonError}</span>
                    </div>
                  )}
                  {currentNode.training.bestPractice && (
                    <div className="p-2 bg-white rounded border border-emerald-200">
                      <strong className="text-emerald-700 block mb-0.5 text-[11px]">Boa prática recomendada:</strong>
                      <span>{currentNode.training.bestPractice}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 🔀 DECISÃO INTERATIVA (Secção 11) */}
            {currentNode.decision && currentNode.decision.options && (
              <div id="flow-decision-container" className="pt-4 border-t border-slate-100 space-y-3">
                <div className="text-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Decisão do Operador
                  </span>
                  <h4 className="text-base font-black text-slate-900 mt-0.5">
                    {currentNode.decision.question}
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-lg mx-auto">
                  {currentNode.decision.options.map((option) => {
                    const isSim = option.label.toUpperCase().includes('SIM');
                    const isNao = option.label.toUpperCase().includes('NÃO') || option.label.toUpperCase().includes('NAO');

                    return (
                      <button
                        key={option.id}
                        id={`btn-decision-${option.id}`}
                        type="button"
                        onClick={() => handleDecision(option)}
                        className={`p-3 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                          isSim
                            ? 'bg-[#f4f9eb] border-[#8CB82A] hover:bg-[#8CB82A] hover:text-white text-slate-900 font-bold'
                            : isNao
                            ? 'bg-rose-50 border-rose-300 hover:bg-rose-600 hover:text-white text-slate-900 font-bold'
                            : 'bg-slate-50 border-slate-200 hover:bg-[#E3067A] hover:text-white text-slate-900 font-bold'
                        }`}
                      >
                        <span className="text-sm font-black tracking-wide">{option.label}</span>
                        {option.description && (
                          <span className="text-[11px] opacity-80 text-center font-normal">{option.description}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Linear Step Navigation */}
            {!currentNode.decision && !isLastStep && (
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onBackToPreviousNode}
                  disabled={session.historyTrail.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Passo Anterior</span>
                </button>

                <button
                  type="button"
                  id="btn-next-step"
                  onClick={handleLinearNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E3067A] hover:bg-[#c40467] text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  <span>Próximo Passo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Last Step / Conclusion Card */}
            {isLastStep && (
              <div id="flow-conclusion-box" className="p-5 rounded-xl bg-[#f4f9eb] border border-[#8CB82A] text-center space-y-2.5">
                <div className="w-9 h-9 rounded-full bg-[#8CB82A] text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h4 className="text-base font-black text-slate-900">
                  Procedimento Concluído com Sucesso
                </h4>
                <p className="text-xs text-slate-700 max-w-lg mx-auto leading-relaxed">
                  Todas as etapas institucionais foram executadas. Certifique-se de que o número do caso foi comunicado ao munícipe e registado na ferramenta de atendimento.
                </p>

                <div className="pt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={onRestartCall}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#00828A] text-white text-xs font-bold hover:bg-[#006e75] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Concluir e Iniciar Novo Atendimento</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
