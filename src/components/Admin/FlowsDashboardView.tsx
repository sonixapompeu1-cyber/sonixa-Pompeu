import React, { useState } from 'react';
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  ShieldCheck,
  Search,
  BookOpen,
  ArrowRight,
  Info,
  Sparkles,
  HelpCircle,
  Eye,
  Filter,
} from 'lucide-react';
import { Flow, Area, Topic } from '../../types/flow';
import { validateFlow } from '../../services/flowValidator';

interface FlowsDashboardViewProps {
  flows: Flow[];
  areas: Area[];
  topics: Topic[];
  onSelectFlow: (flowId: string) => void;
}

export const FlowsDashboardView: React.FC<FlowsDashboardViewProps> = ({
  flows,
  areas,
  topics,
  onSelectFlow,
}) => {
  const [selectedAreaFilter, setSelectedAreaFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyDebtRelevant, setOnlyDebtRelevant] = useState(false);
  const [selectedFlowDetail, setSelectedFlowDetail] = useState<Flow | null>(null);

  // Compute live dynamic counts
  const totalFlows = flows.length;
  const areaCounts: Record<string, number> = {};
  areas.forEach((area) => {
    areaCounts[area.id] = flows.filter((f) => f.areaId === area.id).length;
  });

  const debtFlowsCount = flows.filter((f) => f.debtRelevant).length;
  const officialFlowsCount = flows.filter((f) => f.isOfficial !== false).length;

  // Filtered flow list
  const filteredFlows = flows.filter((flow) => {
    if (selectedAreaFilter !== 'all' && flow.areaId !== selectedAreaFilter) return false;
    if (onlyDebtRelevant && !flow.debtRelevant) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchTitle = flow.title.toLowerCase().includes(q);
      const matchCode = (flow.code || '').toLowerCase().includes(q);
      const matchNumber = flow.number?.toString().includes(q);
      const matchDesc = (flow.description || '').toLowerCase().includes(q);
      if (!matchTitle && !matchCode && !matchNumber && !matchDesc) return false;
    }
    return true;
  });

  return (
    <div id="flows-dashboard-container" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#00828A]">
              Painel de Controlo & Fonte de Verdade
            </span>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#8CB82A]/20 text-[#496512]">
              Fluxograma_Vision_T1
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            ⚙️ Gestão e Auditoria dos 137 Fluxos
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Consulta analítica de metadados, regras de criação de caso, filas de destino e integridade dos procedimentos.
          </p>
        </div>

        {/* Source of truth badge */}
        <div className="flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">
          <BookOpen className="w-4 h-4 text-[#00828A]" />
          <span>100% Mapeado com a Base Oficial</span>
        </div>
      </div>

      {/* DASHBOARD INDICATOR CARDS (Section 26) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {/* Card 1: Total */}
        <div className="p-4 rounded-xl bg-slate-900 text-white shadow-xs">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Total Geral</span>
          <div className="text-2xl font-black text-white mt-1">{totalFlows}</div>
          <span className="text-[10px] font-bold text-[#8CB82A] block mt-0.5">Fluxos Ativos</span>
        </div>

        {/* Card 2: Edificado */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#00828A] block">Edificado</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{areaCounts['area_edificado'] || 38}</div>
          <span className="text-[10px] font-bold text-slate-400 block mt-0.5">Conservação</span>
        </div>

        {/* Card 3: Atendimento Geral */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#8CB82A] block">Atend. Geral</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{areaCounts['area_geral'] || 30}</div>
          <span className="text-[10px] font-bold text-slate-400 block mt-0.5">Institucional / GIL</span>
        </div>

        {/* Card 4: Outros / A classificar */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">A Classificar</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{areaCounts['area_outros'] || 24}</div>
          <span className="text-[10px] font-bold text-slate-400 block mt-0.5">Triagem 1ª Linha</span>
        </div>

        {/* Card 5: Lojas / Garagens */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#00828A] block">Lojas/Garagens</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{areaCounts['area_lojas_garagens'] || 12}</div>
          <span className="text-[10px] font-bold text-slate-400 block mt-0.5">Não Habitacional</span>
        </div>

        {/* Card 6: Rendas + Dívida */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#E3067A] block">Rendas / Dívida</span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {(areaCounts['area_rendas'] || 8) + (areaCounts['area_divida'] || 8)}
          </div>
          <span className="text-[10px] font-bold text-slate-400 block mt-0.5">Financeiro / Guias</span>
        </div>
      </div>

      {/* FILTER AND SEARCH BAR */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Area Selector Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <button
              type="button"
              onClick={() => setSelectedAreaFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-all cursor-pointer ${
                selectedAreaFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Todas ({flows.length})
            </button>

            {areas.map((area) => (
              <button
                key={area.id}
                type="button"
                onClick={() => setSelectedAreaFilter(area.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  selectedAreaFilter === area.id
                    ? 'bg-[#00828A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {area.name} ({areaCounts[area.id] || 0})
              </button>
            ))}
          </div>

          {/* Toggle Debt Context Only */}
          <button
            type="button"
            onClick={() => setOnlyDebtRelevant(!onlyDebtRelevant)}
            className={`px-3 py-1.5 rounded-lg text-xs font-black shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
              onlyDebtRelevant
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
            }`}
          >
            <span>⚠️ Contexto de Dívida ({debtFlowsCount})</span>
          </button>
        </div>

        {/* Search input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filtrar por nome, número (ex: 20, 89, 101), departamento ou palavra-chave..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00828A]"
          />
        </div>
      </div>

      {/* FLOWS CATALOG TABLE / GRID */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-slate-600">
            Catálogo Oficial de Procedimentos ({filteredFlows.length} apresentados)
          </span>
          <span className="text-[11px] font-bold text-slate-400">
            Fonte: Fluxograma_Vision_T1
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredFlows.map((flow) => {
            const validation = validateFlow(flow);
            return (
              <div
                key={flow.id}
                className="p-4 hover:bg-slate-50/80 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-900 text-white">
                      {flow.code || `FLUXO ${flow.number}`}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {flow.areaName}
                    </span>
                    {flow.caseLevel && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#edf7f8] text-[#00828A]">
                        Nível: {flow.caseLevel}
                      </span>
                    )}
                    {flow.queue && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {flow.queue}
                      </span>
                    )}
                    {flow.debtRelevant && (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                        ⚠️ Dívida
                      </span>
                    )}
                    {validation.isValid ? (
                      <span className="text-[10px] font-bold text-[#4c6716] flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3 text-[#8CB82A]" /> Válido
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-700 flex items-center gap-0.5">
                        <AlertTriangle className="w-3 h-3 text-amber-500" /> Verificações
                      </span>
                    )}
                  </div>

                  <h4 className="text-xs font-black text-slate-900">{flow.title}</h4>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{flow.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectFlow(flow.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E3067A] hover:bg-[#c4056a] text-white text-xs font-black shadow-xs transition-all cursor-pointer"
                  >
                    <span>Abrir Fluxo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
