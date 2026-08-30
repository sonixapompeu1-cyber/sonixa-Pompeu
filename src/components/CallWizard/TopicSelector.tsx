import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, FileText, Clock, CheckCircle, Search, ChevronRight } from 'lucide-react';
import { Area, Topic, Flow } from '../../types/flow';

interface TopicSelectorProps {
  area: Area;
  topics: Topic[];
  flows: Flow[];
  onSelectTopic: (topicId: string, flowId?: string) => void;
  onBackToAreas: () => void;
}

export const TopicSelector: React.FC<TopicSelectorProps> = ({
  area,
  topics,
  flows,
  onSelectTopic,
  onBackToAreas,
}) => {
  const [searchFilter, setSearchFilter] = useState('');

  // Find all topics belonging to this area
  const areaTopics = topics.filter((t) => t.areaId === area.id);
  // Also find all flows directly associated with this area
  const areaFlows = flows.filter((f) => f.areaId === area.id);

  const filteredTopics = areaTopics.filter(
    (t) =>
      t.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div id="topic-selector-step" className="max-w-5xl mx-auto space-y-4">
      {/* Navigation Breadcrumb & Header */}
      <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              <span>Tema</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-[#E3067A]">{area.name}</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2 tracking-tight">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: area.color || '#E3067A' }}
              />
              QUAL É O ASSUNTO ESPECÍFICO?
            </h2>
          </div>

          <button
            type="button"
            onClick={onBackToAreas}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar aos Temas</span>
          </button>
        </div>

        <p className="mt-2.5 text-xs text-slate-600">
          Selecione o procedimento operacional correspondente ao pedido concreto do munícipe em <strong className="text-slate-900 font-bold">{area.name}</strong>.
        </p>

        {/* Filter Input */}
        <div className="mt-3 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4 text-slate-400" />
          </div>
          <input
            type="text"
            id="filter-topics-input"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder={`Filtrar assuntos em ${area.name}...`}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#00828A]"
          />
        </div>
      </div>

      {/* Topics List */}
      <div className="space-y-2.5">
        {filteredTopics.length > 0 ? (
          filteredTopics.map((topic) => {
            // Find corresponding flow
            const matchingFlow = areaFlows.find((f) => f.topicId === topic.id || f.id === topic.defaultFlowId);

            return (
              <div
                key={topic.id}
                id={`topic-item-${topic.id}`}
                onClick={() => onSelectTopic(topic.id, matchingFlow?.id)}
                className="group bg-white rounded-xl p-4 border-2 border-slate-100 hover:border-[#E3067A] hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#fdf2f7] text-[#E3067A] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform mt-0.5">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm md:text-base font-bold text-slate-800 group-hover:text-[#E3067A] transition-colors">
                        {topic.title}
                      </h3>
                      {matchingFlow?.code && (
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                          {matchingFlow.code}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      {topic.description || matchingFlow?.description}
                    </p>
                    {matchingFlow && (
                      <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-500 font-medium">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Tempo médio: {matchingFlow.estimatedTime || '3 min'}
                        </span>
                        <span className="flex items-center gap-1 text-[#00828A]">
                          <CheckCircle className="w-3 h-3" />
                          {matchingFlow.nodes.length} passos mapeados
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex items-center justify-end">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E3067A] text-white text-xs font-bold shadow-xs hover:bg-[#c40467] transition-all group-hover:translate-x-1 cursor-pointer"
                  >
                    <span>ABRIR PROCEDIMENTO</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-xl p-8 text-center text-slate-500 border border-slate-200">
            <Search className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-800">Nenhum assunto encontrado para "{searchFilter}"</p>
            <p className="text-xs text-slate-500 mt-1">Tente remover o filtro ou consultar todos os assuntos disponíveis.</p>
          </div>
        )}
      </div>
    </div>
  );
};

