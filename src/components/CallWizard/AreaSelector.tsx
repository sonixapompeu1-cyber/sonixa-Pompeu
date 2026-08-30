import React, { useState } from 'react';
import {
  Receipt,
  Building2,
  PhoneCall,
  AlertCircle,
  HeartHandshake,
  Scale,
  Home,
  Store,
  Users,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  Search,
  Layers,
  Sparkles
} from 'lucide-react';
import { Area, Flow } from '../../types/flow';

interface AreaSelectorProps {
  areas: Area[];
  flows: Flow[];
  onSelectArea: (areaId: string) => void;
  onBackToRgpd: () => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Receipt: <Receipt className="w-5 h-5" />,
  Building2: <Building2 className="w-5 h-5" />,
  PhoneCall: <PhoneCall className="w-5 h-5" />,
  AlertCircle: <AlertCircle className="w-5 h-5" />,
  HeartHandshake: <HeartHandshake className="w-5 h-5" />,
  Scale: <Scale className="w-5 h-5" />,
  Home: <Home className="w-5 h-5" />,
  Store: <Store className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
  HelpCircle: <HelpCircle className="w-5 h-5" />,
};

export const AreaSelector: React.FC<AreaSelectorProps> = ({
  areas,
  flows,
  onSelectArea,
  onBackToRgpd,
}) => {
  const [filterQuery, setFilterQuery] = useState('');

  // Dynamically calculate flow counts per area from loaded flows
  const getAreaFlowCount = (area: Area) => {
    const matching = flows.filter((f) => f.areaId === area.id);
    return matching.length > 0 ? matching.length : area.flowCount;
  };

  const totalCalculatedFlows = areas.reduce((acc, a) => acc + getAreaFlowCount(a), 0);

  const filteredAreas = areas.filter(
    (area) =>
      area.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      area.description.toLowerCase().includes(filterQuery.toLowerCase()) ||
      area.featuredTopics.some((t) => t.toLowerCase().includes(filterQuery.toLowerCase()))
  );

  return (
    <div id="area-selector-step" className="max-w-6xl mx-auto space-y-4">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
              Fase 3: Seleção de Contexto
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              QUAL É O TEMA DO CONTACTO?
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Catálogo Oficial</span>
              <span className="text-xs font-bold text-[#00828A]">{totalCalculatedFlows} fluxos mapeados</span>
            </div>
            <button
              type="button"
              onClick={onBackToRgpd}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar à Validação</span>
            </button>
          </div>
        </div>

        {/* Filter Input */}
        <div className="mt-3 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4 text-slate-400" />
          </div>
          <input
            type="text"
            id="filter-areas-input"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filtrar temas (ex: Rendas, Elevadores, Dívida, Garagens, Avarias)..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#00828A]"
          />
        </div>
      </div>

      {/* Grid of Areas */}
      <div id="areas-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredAreas.map((area) => {
          const count = getAreaFlowCount(area);
          const icon = ICON_MAP[area.iconName] || <Layers className="w-5 h-5" />;

          return (
            <div
              key={area.id}
              id={`area-card-${area.id}`}
              onClick={() => onSelectArea(area.id)}
              className="group bg-white rounded-xl p-5 border-2 border-slate-100 hover:border-[#E3067A] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="p-2.5 rounded-lg transition-transform group-hover:scale-105"
                    style={{
                      backgroundColor: `${area.color}15`,
                      color: area.color || '#E3067A',
                    }}
                  >
                    {icon}
                  </div>
                  <span className="text-[10px] font-bold bg-[#E3067A] text-white px-2 py-0.5 rounded uppercase tracking-wider">
                    {count} {count === 1 ? 'FLUXO' : 'FLUXOS'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-800 group-hover:text-[#E3067A] transition-colors">
                  {area.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {area.description}
                </p>

                {/* Featured Topics Badges */}
                {area.featuredTopics && area.featuredTopics.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {area.featuredTopics.slice(0, 3).map((topicTitle, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-200"
                      >
                        {topicTitle}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-50 text-[#E3067A] text-[10px] font-bold flex items-center justify-between group-hover:gap-1.5 transition-all">
                <span>CONSULTAR ÁREA</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

