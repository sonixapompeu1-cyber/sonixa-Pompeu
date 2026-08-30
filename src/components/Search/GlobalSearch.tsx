import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight, CornerDownLeft, Sparkles, X, Tag } from 'lucide-react';
import { Flow, Area, Topic } from '../../types/flow';
import { searchFlows, SearchResult } from '../../services/searchEngine';

interface GlobalSearchProps {
  flows: Flow[];
  areas: Area[];
  topics: Topic[];
  onSelectFlow: (flowId: string) => void;
  className?: string;
  isCompact?: boolean;
}

const POPULAR_SEARCHES = [
  'guia',
  'referência MB',
  'elevador avariado',
  'entupimento esgoto',
  'acordo de dívida',
  'portão de garagem',
  'esclarecimento de rendas',
  'competências CML',
];

export const GlobalSearch: React.FC<GlobalSearchProps> = ({
  flows,
  areas,
  topics,
  onSelectFlow,
  className = '',
  isCompact = false,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (query.trim().length > 1) {
      const searchRes = searchFlows(query, flows, areas, topics);
      setResults(searchRes.slice(0, 8));
      setIsOpen(true);
    } else {
      setResults([]);
      if (!query) setIsOpen(false);
    }
  }, [query, flows, areas, topics]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (flowId: string) => {
    onSelectFlow(flowId);
    setIsOpen(false);
    setQuery('');
  };

  const handleChipClick = (term: string) => {
    setQuery(term);
    inputRef.current?.focus();
  };

  return (
    <div id="global-search-container" ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative flex items-center">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-5 h-5 text-[#00828A]" />
        </div>
        <input
          ref={inputRef}
          type="text"
          id="global-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (query.trim().length > 1) setIsOpen(true);
          }}
          placeholder="Pesquisar procedimento (ex: 'guia', 'elevador avariado', 'acordo dívida', 'portão')..."
          className={`w-full pl-10 pr-9 py-2 md:py-2.5 rounded-lg bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#00828A] focus:border-transparent shadow-xs transition-all ${
            isCompact ? 'py-1.5 text-xs' : 'py-2 md:py-2.5'
          }`}
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Suggested Search Chips */}
      {!isCompact && !isOpen && (
        <div className="mt-2 flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#E3067A]" /> Sugestões:
          </span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              id={`search-chip-${term.replace(/\s+/g, '-').toLowerCase()}`}
              onClick={() => handleChipClick(term)}
              className="text-[11px] px-2 py-0.5 rounded bg-slate-100 hover:bg-[#fdf2f7] hover:text-[#E3067A] text-slate-600 border border-slate-200 transition-colors font-medium cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {/* Results Dropdown */}
      {isOpen && (
        <div
          id="search-results-dropdown"
          className="absolute z-50 mt-1.5 w-full bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden divide-y divide-slate-100 max-h-[380px] overflow-y-auto animate-in fade-in slide-in-from-top-1 duration-150"
        >
          <div className="px-3.5 py-2 bg-slate-50 flex items-center justify-between border-b border-slate-100">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Procedimentos Encontrados ({results.length})
            </span>
            <span className="text-[10px] text-slate-400">Pressione ESC para fechar</span>
          </div>

          {results.length > 0 ? (
            results.map(({ flow, area, topic, matchReason, matchedKeywords }) => (
              <div
                key={flow.id}
                id={`search-result-${flow.id}`}
                onClick={() => handleSelect(flow.id)}
                className="p-3 hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between group"
              >
                <div className="flex-1 min-w-0 pr-3">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span
                      className="px-1.5 py-0.2 rounded text-[10px] font-bold text-white tracking-wide"
                      style={{ backgroundColor: area?.color || '#00828A' }}
                    >
                      {area?.name || flow.areaName}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 truncate">
                      {topic?.title || flow.topicTitle}
                    </span>
                    {flow.code && (
                      <span className="text-[9px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                        {flow.code}
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs md:text-sm font-bold text-slate-900 group-hover:text-[#E3067A] transition-colors leading-snug">
                    {flow.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-500 line-clamp-1">
                      {flow.description || matchReason}
                    </span>
                  </div>
                  {matchedKeywords.length > 0 && (
                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                      <Tag className="w-2.5 h-2.5 text-slate-400" />
                      {matchedKeywords.slice(0, 4).map((kw) => (
                        <span key={kw} className="text-[9px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E3067A] text-white text-[11px] font-bold shadow-xs hover:bg-[#c40467] transition-all group-hover:translate-x-0.5 cursor-pointer"
                  >
                    <span>CONSULTAR</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-slate-500">
              <Search className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-700">Nenhum procedimento encontrado para "{query}"</p>
              <p className="text-xs text-slate-500 mt-1">
                Tente pesquisar por palavras como "guia", "renda", "elevador", "fração", "GIL" ou selecione uma área abaixo.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
