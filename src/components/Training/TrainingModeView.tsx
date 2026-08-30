import React, { useState } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
  Award,
  Layers,
  FileText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Flow, Area, Topic } from '../../types/flow';

interface TrainingModeViewProps {
  flows: Flow[];
  areas: Area[];
  topics: Topic[];
  onStartRealFlow: (flowId: string) => void;
}

interface TrainingScenario {
  id: number;
  title: string;
  citizenPrompt: string;
  correctAreaId: string;
  correctTopicId: string;
  correctFlowId: string;
  essentialQuestions: string[];
  keyInsight: string;
}

const SCENARIOS: TrainingScenario[] = [
  {
    id: 1,
    title: 'Cenário 1: Elevador Parado com Munícipes no Interior',
    citizenPrompt: 'Estou a ligar do Lote 14 porque o elevador parou entre o 2º e o 3º andar com duas pessoas lá dentro a pedir socorro!',
    correctAreaId: 'area_edificado',
    correctTopicId: 'topic_elevadores',
    correctFlowId: 'fluxo_096',
    essentialQuestions: ['Existem pessoas retidas no interior?', 'Qual é o lote, entrada e andar aproximado?', 'Alguém necessita de assistência médica urgente?'],
    keyInsight: 'Em caso de pessoas presas, ativa-se o Fluxo 96 de Emergência 24h e Sapadores Bombeiros, não o fluxo de avaria normal (Fluxo 20).',
  },
  {
    id: 2,
    title: 'Cenário 2: Pedido de Guia de Pagamento Corrente',
    citizenPrompt: 'Boa tarde, preciso da guia de pagamento da renda deste mês para ir pagar aos CTT porque não recebi a carta.',
    correctAreaId: 'area_rendas',
    correctTopicId: 'topic_rendas_guias',
    correctFlowId: 'fluxo_089',
    essentialQuestions: ['Existe débito direto ativo no mês em causa?', 'Confirmar morada e fração do titular.', 'Pretende receber a guia por e-mail ou levantamento presencial no GIL?'],
    keyInsight: 'Se não houve falha de SDD nem acerto retroativo, aplica-se o Fluxo 89 de emissão regular com encaminhamento para a Fila de Adjuntos.',
  },
  {
    id: 3,
    title: 'Cenário 3: Infiltração em Fração de Loja Comercial',
    citizenPrompt: 'Sou arrendatário da loja de mercearia no rés-do-chão e está a pingar água do teto para cima do balcão de atendimento.',
    correctAreaId: 'area_lojas_garagens',
    correctTopicId: 'topic_lojas_garagens',
    correctFlowId: 'fluxo_lojas_502',
    essentialQuestions: ['A água provém da fração superior habitacional ou da fachada?', 'Existe risco imediato nas instalações elétricas da loja?', 'Identificação do número de fração comercial.'],
    keyInsight: 'Danos no interior de loja comercial devem ser registados ao nível da Fração e tramitados pela Direção de Gestão Patrimonial (DPA).',
  },
];

export const TrainingModeView: React.FC<TrainingModeViewProps> = ({
  flows,
  areas,
  topics,
  onStartRealFlow,
}) => {
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [step, setStep] = useState<'area' | 'topic' | 'flow' | 'result'>('area');
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedFlowId, setSelectedFlowId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const scenario = SCENARIOS[currentScenarioIndex];

  const handleSelectArea = (areaId: string) => {
    setSelectedAreaId(areaId);
    if (areaId === scenario.correctAreaId) {
      setFeedback({ isCorrect: true, message: `✅ Correto! A área adequada é ${areas.find((a) => a.id === areaId)?.name}.` });
      setTimeout(() => {
        setFeedback(null);
        setStep('topic');
      }, 900);
    } else {
      setFeedback({ isCorrect: false, message: `❌ Incorreto. Esta situação deve ser enquadrada na área ${areas.find((a) => a.id === scenario.correctAreaId)?.name}.` });
    }
  };

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    if (topicId === scenario.correctTopicId) {
      setFeedback({ isCorrect: true, message: '✅ Correto! O tema técnico selecionado é o correto.' });
      setTimeout(() => {
        setFeedback(null);
        setStep('flow');
      }, 900);
    } else {
      setFeedback({ isCorrect: false, message: '❌ Incorreto. Selecione o tema que melhor responde à pretensão apresentada.' });
    }
  };

  const handleSelectFlow = (flowId: string) => {
    setSelectedFlowId(flowId);
    const isCorrect = flowId === scenario.correctFlowId;
    setScore((prev) => ({ correct: prev.correct + (isCorrect ? 1 : 0), total: prev.total + 1 }));
    setFeedback({
      isCorrect,
      message: isCorrect
        ? '🎉 Parabéns! Identificou exatamente o fluxo oficial prescrito pela GEBALIS.'
        : `⚠️ O fluxo oficial prescrito para este caso é: ${flows.find((f) => f.id === scenario.correctFlowId)?.title}.`,
    });
    setStep('result');
  };

  const handleNextScenario = () => {
    if (currentScenarioIndex < SCENARIOS.length - 1) {
      setCurrentScenarioIndex((prev) => prev + 1);
    } else {
      setCurrentScenarioIndex(0);
    }
    setStep('area');
    setSelectedAreaId(null);
    setSelectedTopicId(null);
    setSelectedFlowId(null);
    setFeedback(null);
  };

  return (
    <div id="training-mode-container" className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-[#E3067A]">
            Simulação Interativa de Atendimento
          </span>
          <h2 className="text-xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#E3067A]" />
            Modo Formação de Operadores
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Treine a identificação de áreas, temas, recolha de dados críticos e seleção do fluxo oficial exato.
          </p>
        </div>

        {/* Score tracker */}
        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
          <Award className="w-5 h-5 text-[#8CB82A]" />
          <div>
            <span className="text-[10px] font-black uppercase text-slate-400 block">Desempenho</span>
            <span className="text-xs font-black text-slate-900">
              {score.correct} acertos de {score.total} tentativas
            </span>
          </div>
        </div>
      </div>

      {/* Scenario Card */}
      <div className="bg-white rounded-2xl p-6 border-2 border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-white">
              Cenário {scenario.id} de {SCENARIOS.length}
            </span>
            <h3 className="text-base font-black text-slate-900 mt-1.5">{scenario.title}</h3>
          </div>

          <div className="flex items-center gap-1">
            <span className={`w-3 h-3 rounded-full ${step === 'area' ? 'bg-[#E3067A]' : 'bg-slate-300'}`} />
            <span className={`w-3 h-3 rounded-full ${step === 'topic' ? 'bg-[#E3067A]' : 'bg-slate-300'}`} />
            <span className={`w-3 h-3 rounded-full ${step === 'flow' ? 'bg-[#E3067A]' : 'bg-slate-300'}`} />
            <span className={`w-3 h-3 rounded-full ${step === 'result' ? 'bg-[#8CB82A]' : 'bg-slate-300'}`} />
          </div>
        </div>

        {/* Citizen Voice Box */}
        <div className="p-4 rounded-xl bg-[#fdf2f7] border border-pink-200">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#E3067A] block">
            Munícipe ao Telefone:
          </span>
          <p className="text-sm font-semibold text-slate-900 mt-1 italic">
            "{scenario.citizenPrompt}"
          </p>
        </div>

        {/* Feedback alert */}
        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              feedback.isCorrect
                ? 'bg-[#f4f9eb] border-[#8CB82A] text-[#3e5610]'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* STEP 1: CHOOSE AREA */}
        {step === 'area' && (
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
              Passo 1: Qual é a Área Oficial deste Pedido?
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {areas.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => handleSelectArea(area.id)}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#edf7f8] hover:border-[#00828A] text-left transition-all cursor-pointer font-bold text-xs text-slate-800"
                >
                  <span className="block truncate">{area.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: CHOOSE TOPIC */}
        {step === 'topic' && (
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
              Passo 2: Qual é o Tema Específico?
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {topics
                .filter((t) => t.areaId === scenario.correctAreaId)
                .map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleSelectTopic(topic.id)}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#edf7f8] hover:border-[#00828A] text-left transition-all cursor-pointer font-bold text-xs text-slate-800"
                  >
                    <span className="block">{topic.title}</span>
                  </button>
                ))}
            </div>
          </div>
        )}

        {/* STEP 3: CHOOSE FLOW */}
        {step === 'flow' && (
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
              Passo 3: Qual é o Fluxo Oficial a Executar?
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {flows
                .filter((f) => f.areaId === scenario.correctAreaId)
                .slice(0, 4)
                .map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleSelectFlow(f.id)}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#fdf2f7] hover:border-[#E3067A] text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-900 text-white">
                        {f.code || `FLUXO ${f.number}`}
                      </span>
                    </div>
                    <span className="text-xs font-black text-slate-900 mt-1.5 block group-hover:text-[#E3067A]">
                      {f.title}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{f.description}</p>
                  </button>
                ))}
            </div>
          </div>
        )}

        {/* STEP 4: RESULT & LEARNING INSIGHT */}
        {step === 'result' && (
          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
              <div className="flex items-center gap-2 text-[#8CB82A]">
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-wider">
                  Síntese e Regra de Ouro GEBALIS
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                {scenario.keyInsight}
              </p>

              <div className="pt-2 border-t border-white/10">
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                  Perguntas Mandatórias a Efetuar ao Munícipe:
                </span>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                  {scenario.essentialQuestions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleNextScenario}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Próximo Cenário de Treino</span>
              </button>

              <button
                type="button"
                onClick={() => onStartRealFlow(scenario.correctFlowId)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E3067A] hover:bg-[#c4056a] text-white text-xs font-black shadow-xs cursor-pointer transition-all"
              >
                <span>Executar Procedimento Real</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
