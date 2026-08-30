import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  Layers,
  ArrowRight,
  HelpCircle,
  ShieldAlert,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  Info,
  Compass,
} from 'lucide-react';
import { Flow, Area, SmartMatchResult } from '../../types/flow';
import { interpretNaturalLanguage } from '../../services/smartEngine';

interface SmartSearchEngineProps {
  flows: Flow[];
  areas: Area[];
  onSelectFlow: (flowId: string, matchedIntent?: string, userPrompt?: string) => void;
  initialQuery?: string;
}

const EXAMPLE_PHRASES = [
  'O munícipe quer uma guia de pagamento.',
  'O elevador está avariado.',
  'Há uma infiltração na loja.',
  'Quero saber o valor da minha renda.',
  'Quero denunciar uma ocupação.',
  'Preciso de falar com um departamento.',
  'Quero atualizar os meus contactos.',
  'Tenho uma questão sobre renda acessível.',
  'Quero saber se tenho dívida.',
  'Preciso de uma vistoria.',
];

export const SmartSearchEngine: React.FC<SmartSearchEngineProps> = ({
  flows,
  areas,
  onSelectFlow,
  initialQuery = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [matchResult, setMatchResult] = useState<SmartMatchResult | null>(null);
  const [selectedDisambiguationFlowId, setSelectedDisambiguationFlowId] = useState<string | null>(null);

  useEffect(() => {
    if (query.trim().length > 2) {
      const result = interpretNaturalLanguage(query, flows, areas);
      setMatchResult(result);
      setSelectedDisambiguationFlowId(null);
    } else {
      setMatchResult(null);
    }
  }, [query, flows, areas]);

  const handleSelectCandidate = (flowId: string) => {
    onSelectFlow(flowId, matchResult?.detectedIntent, query);
  };

  return (
    <div id="smart-search-engine" className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-[#00828A]/10 text-[#00828A]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              Motor Inteligente de Consulta de Fluxos
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#8CB82A]/20 text-[#496512]">
                137 Fluxos Ativos
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Escreva em linguagem natural a situação do munícipe ou o número do fluxo.
            </p>
          </div>
        </div>

        {/* Source Badge */}
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
          <BookOpen className="w-3.5 h-3.5 text-[#00828A]" />
          <span>Fonte: Fluxograma_Vision_T1</span>
        </div>
      </div>

      {/* Input box */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-5 h-5 text-[#00828A]" />
        </div>
        <input
          type="text"
          id="smart-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex: 'O munícipe quer uma guia de pagamento', 'elevador parado', 'infiltração na loja'..."
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00828A] focus:border-transparent transition-all shadow-xs"
        />
      </div>

      {/* Example Prompt Chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
          <Compass className="w-3 h-3 text-[#E3067A]" /> Exemplos de consulta:
        </span>
        {EXAMPLE_PHRASES.slice(0, 5).map((phrase) => (
          <button
            key={phrase}
            type="button"
            onClick={() => setQuery(phrase)}
            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-100 hover:bg-[#fdf2f7] hover:text-[#E3067A] text-slate-700 border border-slate-200 transition-colors font-semibold cursor-pointer"
          >
            "{phrase}"
          </button>
        ))}
      </div>

      {/* MATCH RESULTS SECTION */}
      {matchResult && matchResult.candidates.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-in fade-in duration-150">
          {/* Detected Intent & Area Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                  Intenção Detetada (IA Semântica)
                </span>
                <span className="text-xs font-black text-slate-900">{matchResult.detectedIntent}</span>
              </div>
              <span className="text-[11px] font-black text-[#00828A] bg-[#edf7f8] px-2 py-0.5 rounded">
                Semântico
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                  Área Identificada
                </span>
                <span className="text-xs font-black text-slate-900">
                  {matchResult.detectedAreaName || 'Múltiplas Áreas'}
                </span>
              </div>
              <span className="text-[11px] font-black text-[#E3067A] bg-[#fdf2f7] px-2 py-0.5 rounded">
                {matchResult.detectedAreaName ? 'Mapeada' : 'Geral'}
              </span>
            </div>
          </div>

          {/* Debt Context Warning Badge */}
          {matchResult.isDebtContext && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-black block uppercase tracking-wide text-[11px] text-amber-800">
                  ⚠️ Contexto de Dívida e Regularização Financeira
                </span>
                <p className="mt-0.5 text-amber-800 font-medium">
                  {matchResult.debtWarningMessage ||
                    'Este procedimento intersecta regras de verificação de recibos em dívida e extrato de conta corrente.'}
                </p>
              </div>
            </div>
          )}

          {/* DISAMBIGUATION STEP (Section 6 & 11) */}
          {matchResult.requiresDisambiguation && matchResult.disambiguationQuestion && (
            <div className="p-4 rounded-xl bg-[#fdf2f7] border-2 border-[#E3067A]/30 space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#E3067A]" />
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">
                  Desambiguação Necessária — {matchResult.disambiguationQuestion.question}
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchResult.disambiguationQuestion.options.map((opt) => (
                  <button
                    key={opt.flowId}
                    type="button"
                    onClick={() => {
                      setSelectedDisambiguationFlowId(opt.flowId);
                      handleSelectCandidate(opt.flowId);
                    }}
                    className="p-3 text-left rounded-xl bg-white border border-pink-200 hover:border-[#E3067A] hover:shadow-xs transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-900 group-hover:text-[#E3067A]">
                        {opt.label}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#E3067A] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{opt.hint}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* CANDIDATE FLOWS LIST */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-slate-500 tracking-wider">
                Fluxos Oficiais Candidatos ({matchResult.candidates.length})
              </span>
              <span className="text-[11px] text-slate-400 font-medium">Classificados por relevância</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchResult.candidates.map((cand, idx) => {
                const isTop = idx === 0;
                return (
                  <div
                    key={cand.flow.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                      isTop
                        ? 'bg-[#edf7f8]/40 border-[#00828A] shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      {/* Flow Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-900 text-white">
                            {cand.flow.code || `FLUXO ${cand.flow.number}`}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {cand.flow.areaName}
                          </span>
                          {cand.flow.debtRelevant && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                              Dívida
                            </span>
                          )}
                        </div>

                        {/* Match score */}
                        <span
                          className={`text-xs font-black px-2 py-0.5 rounded-full ${
                            cand.confidencePercentage >= 85
                              ? 'bg-[#8CB82A] text-white'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {cand.confidencePercentage}%
                        </span>
                      </div>

                      {/* Title */}
                      <h5 className="text-xs font-black text-slate-900 mt-2 line-clamp-2">
                        {cand.flow.title}
                      </h5>

                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {cand.flow.description || cand.flow.intent}
                      </p>

                      {/* Match explanation */}
                      <div className="mt-2 text-[10px] text-slate-400 font-medium flex items-center gap-1">
                        <Info className="w-3 h-3 text-[#00828A]" />
                        <span className="truncate">{cand.matchReason}</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400">
                        {cand.flow.nodes.length} passos
                      </span>

                      <button
                        type="button"
                        onClick={() => handleSelectCandidate(cand.flow.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-all ${
                          isTop
                            ? 'bg-[#E3067A] text-white hover:bg-[#c4056a] shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <span>Iniciar Fluxo</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
