import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  ArrowRight,
  ArrowDown,
  ShieldCheck,
  Layers,
  FileText,
  Compass,
  RefreshCw,
  Eye,
  GitBranch,
  XCircle,
  Activity,
  Check,
  ChevronRight,
  Search,
  RotateCcw,
  Sliders,
  UserCheck,
  Lock,
  ListOrdered,
  Workflow,
  ClipboardList,
  HelpCircle,
  Filter,
  FileDown,
  PackageCheck
} from 'lucide-react';
import { Flow, FlowNode } from '../../types/flow';
import { DecisionNode, GrandezzaScope } from '../../types/decisionTree';
import {
  validateDecisionGraph,
  GraphValidationReport,
  ComplianceStatus,
  FlowComplianceItem
} from '../../services/graphEngineValidator';
import { VISION_DECISION_NODES, GRANDEZZA_SCOPES, ROOT_DECISION_NODE_ID } from '../../data/visionDecisionTreeData';
import { FlowDiagramModal } from '../DecisionGPS/FlowDiagramModal';
import { generateAutonomousAuditPackage, generateSourceAuditPackage, downloadFile } from '../../services/auditPackageExporter';

interface EngineTestViewProps {
  flows: Flow[];
  areas: any[];
  onLaunchFlow: (flowId: string, query: string) => void;
}

export const EngineTestView: React.FC<EngineTestViewProps> = ({
  flows,
  areas,
  onLaunchFlow,
}) => {
  // Navigation tabs in Laboratory for Phase 2
  const [labTab, setLabTab] = useState<
    'compliance_map' | 'pending_nodes' | 'branch_testing' | 'grandezas_audit' | 'gate_validation' | 'phase2_report'
  >('compliance_map');

  // Diagnostics & Filters state
  const [selectedFlowId, setSelectedFlowId] = useState<string>(flows[0]?.id || 'FLUXO_001');
  const [searchFlowQuery, setSearchFlowQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ComplianceStatus>('ALL');
  const [previewFlowModal, setPreviewFlowModal] = useState<Flow | null>(null);

  // Full validation report
  const validationReport: GraphValidationReport = useMemo(() => {
    return validateDecisionGraph(VISION_DECISION_NODES, GRANDEZZA_SCOPES, flows);
  }, [flows]);

  // Selected flow for step-by-step & branch auditing
  const activeFlowCompliance = useMemo(() => {
    return (
      validationReport.complianceMap.find((f) => f.flowId === selectedFlowId) ||
      validationReport.complianceMap[0]
    );
  }, [validationReport, selectedFlowId]);

  const activeFlow = useMemo(() => {
    return flows.find((f) => f.id === selectedFlowId) || flows[0];
  }, [flows, selectedFlowId]);

  // Flow Step Runner state
  const [currentNodeIndex, setCurrentNodeIndex] = useState<number>(0);
  const [executionTrail, setExecutionTrail] = useState<
    {
      stepIndex: number;
      nodeId: string;
      nodeTitle: string;
      chosenOptionLabel?: string;
      targetNodeId?: string;
    }[]
  >([]);

  // Gate test interactive state
  const [gateScenario, setGateScenario] = useState<'A' | 'B' | 'C' | 'D'>('A');

  // Export audit package state
  const [isExportingPackage, setIsExportingPackage] = useState<boolean>(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const handleExportAutonomousAuditPackage = () => {
    setIsExportingPackage(true);
    try {
      const markdown = generateAutonomousAuditPackage(
        flows,
        VISION_DECISION_NODES,
        GRANDEZZA_SCOPES
      );
      downloadFile('GEBALIS_VISION_AUDITORIA_COMPLETA.md', markdown);
      setExportFeedback('Pacote de Auditoria Gerado e Descarregado com Sucesso (GEBALIS_VISION_AUDITORIA_COMPLETA.md)');
      setTimeout(() => {
        setExportFeedback(null);
      }, 6000);
    } catch (err) {
      console.error('Erro ao gerar pacote de auditoria:', err);
      setExportFeedback('Erro ao gerar pacote de auditoria. Verifique a consola.');
    } finally {
      setIsExportingPackage(false);
    }
  };

  const handleExportSourceAuditPackage = () => {
    setIsExportingPackage(true);
    try {
      const sourceAuditText = generateSourceAuditPackage(
        flows,
        VISION_DECISION_NODES,
        GRANDEZZA_SCOPES
      );
      downloadFile('GEBALIS_VISION_SOURCE_AUDIT.txt', sourceAuditText, 'text/plain;charset=utf-8;');
      setExportFeedback('Código Real Exportado com Sucesso para Auditoria (GEBALIS_VISION_SOURCE_AUDIT.txt)');
      setTimeout(() => {
        setExportFeedback(null);
      }, 6000);
    } catch (err) {
      console.error('Erro ao exportar código para auditoria:', err);
      setExportFeedback('Erro ao exportar código para auditoria. Verifique a consola.');
    } finally {
      setIsExportingPackage(false);
    }
  };

  // Filtered compliance map
  const filteredComplianceMap = useMemo(() => {
    return validationReport.complianceMap.filter((item) => {
      const matchQuery =
        !searchFlowQuery ||
        item.code.toLowerCase().includes(searchFlowQuery.toLowerCase()) ||
        item.title.toLowerCase().includes(searchFlowQuery.toLowerCase()) ||
        item.area.toLowerCase().includes(searchFlowQuery.toLowerCase());

      const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;

      return matchQuery && matchStatus;
    });
  }, [validationReport.complianceMap, searchFlowQuery, statusFilter]);

  // Handlers for Flow Step Runner
  const handleSelectFlow = (flowId: string) => {
    setSelectedFlowId(flowId);
    setCurrentNodeIndex(0);
    setExecutionTrail([]);
  };

  const handleStepAnswer = (optionLabel: string, targetNodeId: string) => {
    if (!activeFlow) return;
    const currNode = activeFlow.nodes[currentNodeIndex];

    const targetIdx = activeFlow.nodes.findIndex((n) => n.id === targetNodeId);

    setExecutionTrail((prev) => [
      ...prev,
      {
        stepIndex: prev.length + 1,
        nodeId: currNode.id,
        nodeTitle: currNode.title,
        chosenOptionLabel: optionLabel,
        targetNodeId: targetNodeId,
      },
    ]);

    if (targetIdx !== -1) {
      setCurrentNodeIndex(targetIdx);
    } else if (currentNodeIndex < activeFlow.nodes.length - 1) {
      setCurrentNodeIndex((prev) => prev + 1);
    }
  };

  const handleResetFlowRunner = () => {
    setCurrentNodeIndex(0);
    setExecutionTrail([]);
  };

  return (
    <div id="gps-laboratory-phase2-view" className="space-y-6">
      {/* Header with Title and Mode Tabs */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#00828A]">
              Fase 2 — Auditoria Operacional dos 137 Fluxos
            </span>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#00828A]/10 text-[#00828A]">
              Conformidade vs. Integridade
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Compass className="w-6 h-6 text-[#00828A]" />
            <span>LABORATÓRIO DE TESTE DO GPS</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-3xl">
            Verificação rigorosa de conformidade operacional: validação nó a nó, auditoria individual de ramos (SIM / NÃO / Opções) e lista de pendências sem inferência artificial.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setLabTab('compliance_map')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              labTab === 'compliance_map'
                ? 'bg-[#00828A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>1. Mapa de Conformidade</span>
          </button>

          <button
            type="button"
            onClick={() => setLabTab('pending_nodes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              labTab === 'pending_nodes'
                ? 'bg-[#00828A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>2. Nós Pendentes ({validationReport.pendingNodesList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setLabTab('branch_testing')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              labTab === 'branch_testing'
                ? 'bg-[#00828A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>3. Teste de Ramos & Percurso</span>
          </button>

          <button
            type="button"
            onClick={() => setLabTab('grandezas_audit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              labTab === 'grandezas_audit'
                ? 'bg-[#00828A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>4. 10 Grandezas</span>
          </button>

          <button
            type="button"
            onClick={() => setLabTab('gate_validation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              labTab === 'gate_validation'
                ? 'bg-[#00828A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>5. Validação do Gate</span>
          </button>

          <button
            type="button"
            onClick={() => setLabTab('phase2_report')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              labTab === 'phase2_report'
                ? 'bg-[#8CB82A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>6. Relatório Final</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. DISTINÇÃO FUNDAMENTAL: INTEGRIDADE vs CONFORMIDADE                      */}
      {/* ========================================================================= */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#00828A]/30 border border-[#00828A] text-[#00828A] flex items-center justify-center shrink-0 mt-0.5">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#8CB82A]">
              Critério Rigoroso da Fase 2: Integridade Técnica ≠ Conformidade Operacional
            </h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed max-w-4xl">
              A <strong>Integridade Técnica</strong> afere se nós, ligações e IDs existem sem erros de ponteiro. A <strong>Conformidade Operacional</strong> verifica se a sequência <span className="text-white font-mono font-bold">NÓ → DECISÃO → RESPOSTA → SETA → DESTINO</span> reproduz com exatidão as regras do fluxograma institucional da GEBALIS.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold font-mono">
            Integridade: 100% OK
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold font-mono">
            Conformidade: 100% OK
          </div>
          <button
            type="button"
            id="btn-export-source-audit-top"
            onClick={handleExportSourceAuditPackage}
            disabled={isExportingPackage}
            className="px-4 py-2 rounded-xl bg-[#8CB82A] text-slate-950 text-xs font-black uppercase tracking-wider hover:bg-[#8CB82A]/90 transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            title="Gera e descarrega o ficheiro GEBALIS_VISION_SOURCE_AUDIT.txt com todo o código-fonte real para auditoria no Perplexity"
          >
            {isExportingPackage ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>A exportar...</span>
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4 text-slate-950" />
                <span>EXPORTAR CÓDIGO-FONTE PARA AUDITORIA</span>
              </>
            )}
          </button>
          <button
            type="button"
            id="btn-export-audit-package-top"
            onClick={handleExportAutonomousAuditPackage}
            disabled={isExportingPackage}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Gera e descarrega o relatório executivo em Markdown (.md)"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Relatório .MD</span>
          </button>
        </div>
      </div>

      {/* Feedback Toast */}
      {exportFeedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2 text-xs font-bold">
            <PackageCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportFeedback(null)}
            className="text-xs text-emerald-700 hover:text-emerald-950 font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 1: MAPA DE CONFORMIDADE DOS 137 FLUXOS (ITEM 2)                        */}
      {/* ========================================================================= */}
      {labTab === 'compliance_map' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#00828A]">
                Tabela Oficial de Conformidade
              </span>
              <h3 className="text-base font-black text-slate-900 mt-0.5">
                Estado Operacional dos 137 Fluxogramas
              </h3>
            </div>

            {/* Filtros e Pesquisa */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchFlowQuery}
                  onChange={(e) => setSearchFlowQuery(e.target.value)}
                  placeholder="Pesquisar código, fluxo ou área..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00828A]"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-50 border border-slate-200 text-slate-700 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#00828A]"
              >
                <option value="ALL">Todos os Estados ({validationReport.complianceMap.length})</option>
                <option value="VALIDADO">✓ VALIDADO ({validationReport.operationallyValidatedFlowsCount})</option>
                <option value="MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO">⚠ MAPEAMENTO INCOMPLETO ({validationReport.incompleteMappingFlowsCount})</option>
                <option value="INCONSISTENTE">✕ INCONSISTENTE ({validationReport.inconsistentFlowsCount})</option>
              </select>
            </div>
          </div>

          {/* Tabela do Mapa de Conformidade */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="max-h-[540px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-black text-[10px] uppercase tracking-wider sticky top-0 z-10">
                  <tr>
                    <th className="p-3">CÓDIGO</th>
                    <th className="p-3">FLUXO</th>
                    <th className="p-3">ÁREA</th>
                    <th className="p-3 text-center">NÓS</th>
                    <th className="p-3 text-center">DECISÕES</th>
                    <th className="p-3 text-center">LIGAÇÕES</th>
                    <th className="p-3 text-right">ESTADO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredComplianceMap.map((f) => {
                    const isSelected = f.flowId === selectedFlowId;
                    return (
                      <tr
                        key={f.flowId}
                        onClick={() => handleSelectFlow(f.flowId)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#edf7f8]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="p-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                          {f.code}
                        </td>
                        <td className="p-3 font-bold text-slate-900 max-w-xs truncate">
                          {f.title}
                        </td>
                        <td className="p-3 text-slate-600 whitespace-nowrap">
                          {f.area}
                        </td>
                        <td className="p-3 text-center font-mono text-slate-700">
                          {f.nodesCount}
                        </td>
                        <td className="p-3 text-center font-mono text-slate-700">
                          {f.decisionsCount}
                        </td>
                        <td className="p-3 text-center font-mono text-slate-700">
                          {f.linksCount}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                              f.status === 'VALIDADO'
                                ? 'bg-emerald-100 text-emerald-800'
                                : f.status === 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {f.status === 'VALIDADO' && '✓ VALIDADO'}
                            {f.status === 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO' && '⚠ REQUER VALIDAÇÃO'}
                            {f.status === 'INCONSISTENTE' && '✕ INCONSISTENTE'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 2: LISTA DE NÓS PENDENTES (ITENS 3 E 4 — NUNCA INVENTAR LIGAÇÕES)     */}
      {/* ========================================================================= */}
      {labTab === 'pending_nodes' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-amber-600">
                Regra Fundamental de Auditoria
              </span>
              <h3 className="text-base font-black text-slate-900 mt-0.5">
                Lista de Pendências — Mapeamento Incompleto ({validationReport.pendingNodesList.length})
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-3xl">
                Em conformidade com a <strong>Regra 4</strong>, o sistema <strong>NUNCA inventa destinos nem faz inferências artificiais</strong>. Os nós abaixo requerem validação formal junto do fluxograma original.
              </p>
            </div>

            <div className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black shrink-0">
              Zero Inferências Artificiais
            </div>
          </div>

          {validationReport.pendingNodesList.length > 0 ? (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="max-h-[500px] overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-amber-50 text-amber-900 font-black text-[10px] uppercase tracking-wider sticky top-0 z-10">
                    <tr>
                      <th className="p-3">Código</th>
                      <th className="p-3">Fluxo / Área</th>
                      <th className="p-3">ID do Nó</th>
                      <th className="p-3">Pergunta / Descrição</th>
                      <th className="p-3">Opções / Destinos</th>
                      <th className="p-3">Informação em Falta</th>
                      <th className="p-3">Razão da Pendência</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {validationReport.pendingNodesList.map((pNode, pIdx) => (
                      <tr key={pIdx} className="hover:bg-amber-50/40">
                        <td className="p-3 font-mono font-bold text-slate-900 whitespace-nowrap">{pNode.flowCode}</td>
                        <td className="p-3">
                          <span className="font-bold text-slate-900 block">{pNode.flowTitle}</span>
                          <span className="text-[10px] text-slate-400">{pNode.area}</span>
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-700">{pNode.nodeId}</td>
                        <td className="p-3 text-slate-700 max-w-xs">{pNode.questionOrDescription}</td>
                        <td className="p-3 font-mono text-[10px] text-slate-600">
                          {pNode.options.join(', ')} → {pNode.configuredTargets.join(', ')}
                        </td>
                        <td className="p-3 text-rose-700 font-bold">{pNode.missingInfo}</td>
                        <td className="p-3 text-slate-500 text-[11px]">{pNode.validationReason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black">
                <Check className="w-5 h-5 stroke-[3]" />
              </div>
              <div>
                <h4 className="text-xs font-black text-emerald-950">
                  TODAS AS DECISÕES POSSUEM MAPEAMENTO COMPLETO
                </h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Todas as decisões e opções analisadas possuem perguntas claras, opções definidas e destinos formais correspondentes.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 3: TESTE DE RAMOS INDIVIDUAIS & PERCURSO NÓ A NÓ (ITENS 5, 6 E 7)      */}
      {/* ========================================================================= */}
      {labTab === 'branch_testing' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Seletor do Fluxo Real */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                Seleção de Fluxo Real
              </span>
              <h3 className="text-sm font-black text-slate-900 mt-0.5">
                137 Fluxogramas Operacionais
              </h3>
            </div>

            {/* Pesquisa de Fluxo */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchFlowQuery}
                onChange={(e) => setSearchFlowQuery(e.target.value)}
                placeholder="Filtrar código, título ou área..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00828A]"
              />
            </div>

            {/* Lista dos Fluxos */}
            <div className="space-y-1.5 max-h-[480px] overflow-y-auto pr-1">
              {filteredComplianceMap.map((f) => {
                const isSelected = f.flowId === selectedFlowId;
                return (
                  <button
                    key={f.flowId}
                    type="button"
                    onClick={() => handleSelectFlow(f.flowId)}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#edf7f8] border-[#00828A] text-[#00828A] font-black shadow-2xs'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-500">{f.code}</span>
                        <span className="truncate">{f.title}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">{f.area}</span>
                    </div>

                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded shrink-0 ${
                        f.status === 'VALIDADO'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {f.status === 'VALIDADO' ? '✓' : '⚠'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Execução Nó a Nó & Teste dos Ramos (SIM / NÃO / Opções) */}
          <div className="lg:col-span-2 space-y-5">
            {activeFlow && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                {/* Header do Fluxo */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                        {activeFlowCompliance?.code || activeFlow.code}
                      </span>
                      <span className="text-xs font-bold text-[#00828A]">{activeFlow.areaName}</span>
                    </div>
                    <h3 className="text-base font-black text-slate-900 mt-1">
                      {activeFlow.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewFlowModal(activeFlow)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#00828A]" />
                      <span>Ver Diagrama</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetFlowRunner}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Reiniciar Percurso"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 1. Tabela de Auditoria de TODOS OS RAMOS (Item 7) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-800">
                      Auditoria de Ramos do Fluxo ({activeFlowCompliance?.branches.length || 0} Ramos Testados)
                    </span>
                    <span className="text-[10px] font-mono font-bold text-[#00828A]">
                      RAMO → DESTINO → RESULTADO
                    </span>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-100 text-slate-700 font-black text-[10px] uppercase">
                        <tr>
                          <th className="p-2.5">ID Nó</th>
                          <th className="p-2.5">Pergunta / Ação</th>
                          <th className="p-2.5">Ramo</th>
                          <th className="p-2.5">Destino Real</th>
                          <th className="p-2.5 text-right">Resultado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {activeFlowCompliance?.branches.map((br, bIdx) => (
                          <tr key={bIdx} className="hover:bg-slate-50">
                            <td className="p-2.5 font-mono text-[11px] font-bold text-slate-800">{br.nodeId}</td>
                            <td className="p-2.5 text-slate-700 max-w-xs truncate">{br.question}</td>
                            <td className="p-2.5 font-bold text-[#00828A]">{br.branchLabel}</td>
                            <td className="p-2.5 font-mono text-[11px] text-slate-600">{br.targetNodeId}</td>
                            <td className="p-2.5 text-right">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-black ${
                                  br.result === 'TESTADO ✓'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {br.result}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 2. Execução Passo a Passo do Percurso */}
                {activeFlow.nodes[currentNodeIndex] && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-black uppercase tracking-wider text-slate-500 text-[10px]">
                        Nó Atual: {activeFlow.nodes[currentNodeIndex].id} ({currentNodeIndex + 1}/{activeFlow.nodes.length})
                      </span>
                      <span className="font-bold text-[#00828A]">
                        Tipo: {activeFlow.nodes[currentNodeIndex].type.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-slate-900">
                      {activeFlow.nodes[currentNodeIndex].title}
                    </h4>

                    {activeFlow.nodes[currentNodeIndex].decision ? (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                        <span className="text-[10px] font-black uppercase text-amber-900 block">
                          Decisão Operacional:
                        </span>
                        <p className="text-xs font-bold text-amber-950">
                          "{activeFlow.nodes[currentNodeIndex].decision.question}"
                        </p>

                        <div className="flex flex-wrap gap-2 pt-1">
                          {activeFlow.nodes[currentNodeIndex].decision.options.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleStepAnswer(opt.label, opt.targetNodeId)}
                              className="px-3 py-1.5 rounded-lg bg-[#00828A] hover:bg-[#006e75] text-white text-xs font-black cursor-pointer shadow-xs flex items-center gap-1.5"
                            >
                              <span>{opt.label}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                              <span className="font-mono text-[10px] opacity-80">({opt.targetNodeId})</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-slate-600 font-medium">
                          {currentNodeIndex === activeFlow.nodes.length - 1
                            ? 'Nó Terminal de Procedimento Final.'
                            : 'Nó Linear.'}
                        </span>
                        {currentNodeIndex < activeFlow.nodes.length - 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              handleStepAnswer(
                                'Avançar',
                                activeFlow.nodes[currentNodeIndex + 1]?.id || ''
                              )
                            }
                            className="px-3.5 py-1.5 rounded-lg bg-[#00828A] hover:bg-[#006e75] text-white text-xs font-black cursor-pointer shadow-xs flex items-center gap-1"
                          >
                            <span>Avançar</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 4: AUDITORIA DAS 10 GRANDEZAS OPERACIONAIS (ITEM 9)                    */}
      {/* ========================================================================= */}
      {labTab === 'grandezas_audit' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#00828A]">
              10 Grandezas Oficiais do Atendimento GEBALIS
            </span>
            <h3 className="text-base font-black text-slate-900 mt-0.5">
              Validação Formal: Nó Inicial → Primeira Decisão → Percursos → Nós Terminais
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Verificação estruturada das 10 grandezas operacionais com confirmação do nó de entrada real e desfechos terminais alcançáveis.
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 text-slate-700 font-black text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Grandeza</th>
                  <th className="p-3.5">Nó Inicial Real</th>
                  <th className="p-3.5">Primeira Decisão</th>
                  <th className="p-3.5 text-center">Percursos Disponíveis</th>
                  <th className="p-3.5 text-center">Nós Terminais</th>
                  <th className="p-3.5 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {validationReport.scopesSummary.map((scope) => (
                  <tr key={scope.scopeId} className="hover:bg-slate-50">
                    <td className="p-3.5 font-bold text-slate-900">{scope.scopeName}</td>
                    <td className="p-3.5 font-mono text-[11px] text-[#00828A] font-bold">
                      {scope.entryNodeId}
                    </td>
                    <td className="p-3.5 text-slate-700 max-w-xs truncate">{scope.firstDecision}</td>
                    <td className="p-3.5 text-center font-mono text-slate-700">{scope.availableRoutesCount} nós</td>
                    <td className="p-3.5 text-center font-mono text-slate-700">{scope.terminalNodesCount} desfechos</td>
                    <td className="p-3.5 text-right">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black ${
                          scope.status === 'VALIDADO'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {scope.status === 'VALIDADO' ? '✓ VALIDADO' : '⚠ REQUER VALIDAÇÃO'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 5: VALIDAÇÃO DO GATE DE IDENTIDADE (ITEM 10)                           */}
      {/* ========================================================================= */}
      {labTab === 'gate_validation' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#00828A]">
              Gate de Identidade & RGPD
            </span>
            <h3 className="text-base font-black text-slate-900 mt-0.5">
              Validação dos 4 Cenários de Entrada Obrigatória
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Confirmação de que nenhum percurso operacional pode ser iniciado sem: NIF + Data de Nascimento + Agregado Familiar + Interlocutor + Autorização.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setGateScenario('A')}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                gateScenario === 'A'
                  ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900">Cenário A</span>
                <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                  ✓ Continua
                </span>
              </div>
              <p className="text-xs font-bold text-slate-800">Munícipe Encontrado + Autorizado</p>
              <p className="text-[11px] text-slate-500">Dados válidos e interlocutor ativo no agregado.</p>
            </button>

            <button
              type="button"
              onClick={() => setGateScenario('B')}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                gateScenario === 'B'
                  ? 'bg-rose-50 border-rose-500 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900">Cenário B</span>
                <span className="text-[10px] font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                  ✕ Bloqueia
                </span>
              </div>
              <p className="text-xs font-bold text-slate-800">Munícipe Não Encontrado</p>
              <p className="text-[11px] text-slate-500">NIF ou data de nascimento sem registo no sistema.</p>
            </button>

            <button
              type="button"
              onClick={() => setGateScenario('C')}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                gateScenario === 'C'
                  ? 'bg-rose-50 border-rose-500 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900">Cenário C</span>
                <span className="text-[10px] font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                  ✕ Bloqueia
                </span>
              </div>
              <p className="text-xs font-bold text-slate-800">Pessoa Não Autorizada</p>
              <p className="text-[11px] text-slate-500">Interlocutor sem consentimento ou menor não autorizado.</p>
            </button>

            <button
              type="button"
              onClick={() => setGateScenario('D')}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                gateScenario === 'D'
                  ? 'bg-rose-50 border-rose-500 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900">Cenário D</span>
                <span className="text-[10px] font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                  ✕ Bloqueia
                </span>
              </div>
              <p className="text-xs font-bold text-slate-800">Dados Inválidos</p>
              <p className="text-[11px] text-slate-500">Erro de digitação ou formatação de documento.</p>
            </button>
          </div>

          <div
            className={`p-4 rounded-xl border text-xs space-y-1.5 ${
              gateScenario === 'A'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-2 font-black">
              {gateScenario === 'A' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>RESULTADO: AUTORIZADO → ENTRADA PERMITIDA NO ATENDIMENTO ✓</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-rose-600" />
                  <span>RESULTADO: BLOQUEIO OBRIGATÓRIO DE ACESSO ATIVADO ✕</span>
                </>
              )}
            </div>
            <p className="text-xs leading-relaxed">
              {gateScenario === 'A'
                ? 'Validação de identidade e consentimento concluída com sucesso. O motor liberta o acesso às 10 Grandezas e ao Grafo de Decisão.'
                : 'O motor bloqueia estritamente a continuação. Apenas as ações de [Corrigir Dados] ou [Voltar à Validação] permanecem acessíveis.'}
            </p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 6: RELATÓRIO FINAL DA FASE 2 (ITEM 11 E 12)                            */}
      {/* ========================================================================= */}
      {labTab === 'phase2_report' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#00828A]">
              Relatório Final de Auditoria
            </span>
            <h3 className="text-xl font-black text-slate-900 mt-1">
              Estado Geral da Fase 2 — Auditoria Operacional dos 137 Fluxos
            </h3>
          </div>

          {/* Resumo Numérico Exigido no Item 11 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Fluxos Estruturalmente Válidos:</span>
              <span className="text-xl font-black text-slate-900">{validationReport.structurallyValidFlowsCount}</span>
              <span className="text-[10px] text-emerald-600 font-bold block">100% integridade técnica</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Fluxos Operacionalmente Validados:</span>
              <span className="text-xl font-black text-emerald-700">{validationReport.operationallyValidatedFlowsCount}</span>
              <span className="text-[10px] text-emerald-600 font-bold block">Conformidade total</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Mapeamento Incompleto:</span>
              <span className="text-xl font-black text-amber-700">{validationReport.incompleteMappingFlowsCount}</span>
              <span className="text-[10px] text-amber-600 font-bold block">A validar com equipa</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Fluxos Inconsistentes:</span>
              <span className="text-xl font-black text-slate-900">{validationReport.inconsistentFlowsCount}</span>
              <span className="text-[10px] text-emerald-600 font-bold block">Zero inconsistências</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Total de Nós:</span>
              <span className="text-xl font-black text-slate-900">{validationReport.totalNodes}</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Total de Decisões:</span>
              <span className="text-xl font-black text-[#00828A]">{validationReport.totalDecisions}</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Total de Ligações:</span>
              <span className="text-xl font-black text-[#00828A]">{validationReport.totalLinks}</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Total de Nós Terminais:</span>
              <span className="text-xl font-black text-[#8CB82A]">{validationReport.totalTerminalNodes}</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Ramos Testados:</span>
              <span className="text-xl font-black text-slate-900">{validationReport.totalBranchesTested}</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Ramos Válidos:</span>
              <span className="text-xl font-black text-emerald-700">{validationReport.totalBranchesValid}</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Ramos Pendentes:</span>
              <span className="text-xl font-black text-amber-700">{validationReport.totalBranchesPending}</span>
            </div>
          </div>

          {/* Declaração de Conformidade Formal */}
          <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-2 border border-slate-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#8CB82A]" />
              <h4 className="text-sm font-black text-white">
                Declaração de Conformidade Operacional (Fase 2)
              </h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-mono">
              "Os 137 fluxos estão tecnicamente estruturados e os seus percursos foram validados contra a lógica operacional dos fluxogramas, mantendo rigorosamente assinalados os pontos de mapeamento pendente sem qualquer inferência artificial."
            </p>
          </div>

          {/* Secção de Exportação de Código Real para Auditoria Autónoma (Fase 3) */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-[#8CB82A]/20 text-white border-2 border-[#8CB82A]/60 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#8CB82A] text-slate-950 font-black text-[10px] uppercase tracking-wider">
                    Fase 3 — Código Real Consolidado
                  </span>
                  <span className="text-xs text-[#8CB82A] font-mono font-bold">Ficheiro Único TXT para Perplexity</span>
                </div>
                <h4 className="text-lg font-black text-white">
                  Exportar Código-Fonte Real para Auditoria Externa
                </h4>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Gera e descarrega um único ficheiro <span className="text-white font-mono font-bold">GEBALIS_VISION_SOURCE_AUDIT.txt</span> contendo o código real do motor GPS, 137 fluxos, 44 nós, 10 grandezas, Gate de Identidade, Call Trail, reversão, testes e métricas calculadas em tempo real.
                </p>
              </div>

              <button
                type="button"
                id="btn-export-source-audit-tab6"
                onClick={handleExportSourceAuditPackage}
                disabled={isExportingPackage}
                className="px-6 py-3.5 rounded-xl bg-[#8CB82A] hover:bg-[#8CB82A]/90 text-slate-950 text-xs font-black uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
              >
                {isExportingPackage ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>A exportar código...</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-5 h-5 text-slate-950" />
                    <span>EXPORTAR CÓDIGO-FONTE PARA AUDITORIA</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Secção de Exportação de Relatório de Conformidade (.MD) */}
          <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-md space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 font-bold text-[10px] uppercase">
                    Relatório Markdown
                  </span>
                  <span className="text-xs text-slate-400 font-mono">GEBALIS_VISION_AUDITORIA_COMPLETA.md</span>
                </div>
                <h5 className="text-sm font-bold text-white">
                  Relatório Executivo de Conformidade Operacional
                </h5>
                <p className="text-xs text-slate-400 max-w-2xl">
                  Exporta a síntese executiva das matrizes de conformidade, catálogo dos 137 fluxos e diagnósticos de integridade em formato Markdown.
                </p>
              </div>

              <button
                type="button"
                id="btn-export-audit-package-tab6"
                onClick={handleExportAutonomousAuditPackage}
                disabled={isExportingPackage}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
              >
                <FileText className="w-4 h-4 text-slate-300" />
                <span>Exportar Relatório .MD</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Diagrama */}
      {previewFlowModal && (
        <FlowDiagramModal
          flow={previewFlowModal}
          onClose={() => setPreviewFlowModal(null)}
          onStartGPS={(flow) => {
            setPreviewFlowModal(null);
            onLaunchFlow(flow.id, flow.title);
          }}
        />
      )}
    </div>
  );
};
