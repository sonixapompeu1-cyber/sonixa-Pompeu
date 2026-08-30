import React, { useState } from 'react';
import {
  X,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Layers,
  Sparkles,
  RefreshCw,
  Eye,
  Check
} from 'lucide-react';
import { Flow, FlowValidationSummary } from '../../types/flow';
import { validateFlow } from '../../services/flowValidator';
import { parseJsonFlows } from '../../services/vsdxParser';

interface FlowManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  flows: Flow[];
  onImportFlows: (newFlows: Flow[]) => void;
  onResetToDefault: () => void;
}

export const FlowManagerModal: React.FC<FlowManagerModalProps> = ({
  isOpen,
  onClose,
  flows,
  onImportFlows,
  onResetToDefault,
}) => {
  const [activeTab, setActiveTab] = useState<'audit' | 'import' | 'export'>('audit');
  const [importJsonText, setImportJsonText] = useState('');
  const [importFeedback, setImportFeedback] = useState<{
    success?: boolean;
    message?: string;
    details?: string[];
  } | null>(null);
  const [selectedFlowToInspect, setSelectedFlowToInspect] = useState<Flow | null>(null);

  if (!isOpen) return null;

  // Run validation on all flows
  const validationResults: { flow: Flow; summary: FlowValidationSummary }[] = flows.map((f) => ({
    flow: f,
    summary: validateFlow(f),
  }));

  const validCount = validationResults.filter((r) => r.summary.isValid).length;
  const warningsCount = validationResults.filter((r) => !r.summary.isValid).length;

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(flows, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `gebalis_vision_fluxos_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleProcessImport = () => {
    if (!importJsonText.trim()) {
      setImportFeedback({
        success: false,
        message: 'Por favor, introduza o conteúdo JSON ou carregue um ficheiro estruturado.',
      });
      return;
    }

    const result = parseJsonFlows(importJsonText);
    if (result.success) {
      onImportFlows(result.importedFlows);
      setImportFeedback({
        success: true,
        message: `${result.importedFlows.length} fluxos importados e validados com sucesso!`,
        details: result.warnings,
      });
      setImportJsonText('');
    } else {
      setImportFeedback({
        success: false,
        message: 'Falha na validação do ficheiro:',
        details: result.errors,
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportJsonText(content);
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#00828A]">
              Motor de Fluxos & Auditoria Estrutural
            </span>
            <h2 className="text-xl font-black text-slate-900">
              Gestão e Validação de Fluxogramas GEBALIS
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-slate-200 px-6 bg-white gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`py-3 px-4 font-bold text-xs border-b-2 flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'audit'
                ? 'border-[#E3067A] text-[#E3067A]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Auditoria & Validação ({flows.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('import')}
            className={`py-3 px-4 font-bold text-xs border-b-2 flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'import'
                ? 'border-[#E3067A] text-[#E3067A]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Importar Fluxos (VSDX / JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`py-3 px-4 font-bold text-xs border-b-2 flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'export'
                ? 'border-[#E3067A] text-[#E3067A]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Exportar Base de Dados</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* TAB 1: AUDITORIA E VALIDAÇÃO */}
          {activeTab === 'audit' && (
            <div className="space-y-6">
              {/* Summary Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs text-slate-500 font-bold uppercase block">Total de Fluxos</span>
                  <span className="text-2xl font-black text-slate-900">{flows.length}</span>
                </div>
                <div className="p-4 rounded-xl bg-[#f4f9eb] border border-[#8CB82A]">
                  <span className="text-xs text-[#445b13] font-bold uppercase block">✓ Estrutura Válida</span>
                  <span className="text-2xl font-black text-[#445b13]">{validCount}</span>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-300">
                  <span className="text-xs text-amber-800 font-bold uppercase block">⚠ Com Avisos</span>
                  <span className="text-2xl font-black text-amber-900">{warningsCount}</span>
                </div>
              </div>

              {/* List of flows with validation checks */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Verificação de Integridade dos Grafos
                </h4>

                {validationResults.map(({ flow, summary }) => (
                  <div
                    key={flow.id}
                    className="p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {flow.areaName}
                        </span>
                        <h5 className="text-sm font-black text-slate-900">{flow.title}</h5>
                        {flow.code && (
                          <span className="text-[10px] font-mono text-slate-400">
                            ({flow.code})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span>{flow.nodes.length} nós</span>
                        <span>•</span>
                        <span>Início: {flow.startNodeId}</span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      {summary.isValid ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#445b13] bg-[#f4f9eb] px-2.5 py-1 rounded-lg border border-[#8CB82A]">
                          <Check className="w-3.5 h-3.5" />
                          <span>✓ Estrutura válida</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-300">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>⚠ Necessita de validação</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: IMPORTAÇÃO */}
          {activeTab === 'import' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                <p className="font-bold text-slate-900">Como funciona o Importador de Fluxos:</p>
                <p>
                  O motor de fluxos suporta carregamento de ficheiros estruturados em JSON contendo áreas, assuntos, nós, decisões (SIM/NÃO), tarefas para filas Salesforce e regras de encaminhamento GIL.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Carregar Ficheiro (.json / .vsdx XML)
                </label>
                <input
                  type="file"
                  accept=".json,.xml,.vsdx"
                  onChange={handleFileUpload}
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#00828A] file:text-white hover:file:bg-[#006e75] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Ou Cole a Estrutura JSON dos Fluxos:
                </label>
                <textarea
                  rows={8}
                  value={importJsonText}
                  onChange={(e) => setImportJsonText(e.target.value)}
                  placeholder={`{\n  "area": "Rendas",\n  "id": "fluxo_091",\n  "title": "Pedido de débito direto",\n  "nodes": [\n    {\n      "id": "n01",\n      "type": "start",\n      "title": "Início"\n    }\n  ]\n}`}
                  className="w-full font-mono text-xs p-3 rounded-xl border border-slate-200 bg-slate-900 text-emerald-400 focus:outline-none focus:ring-2 focus:ring-[#E3067A]"
                />
              </div>

              {importFeedback && (
                <div
                  className={`p-4 rounded-xl border text-xs ${
                    importFeedback.success
                      ? 'bg-[#f4f9eb] border-[#8CB82A] text-[#445b13]'
                      : 'bg-rose-50 border-rose-300 text-rose-800'
                  }`}
                >
                  <p className="font-bold">{importFeedback.message}</p>
                  {importFeedback.details && (
                    <ul className="mt-1 list-disc list-inside space-y-0.5">
                      {importFeedback.details.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onResetToDefault}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Repor Base de Dados Oficial Inicial</span>
                </button>

                <button
                  type="button"
                  onClick={handleProcessImport}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E3067A] hover:bg-[#c40467] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Validar e Importar Fluxos</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: EXPORTAÇÃO */}
          {activeTab === 'export' && (
            <div className="space-y-6 text-center py-6">
              <FileCode className="w-12 h-12 text-[#00828A] mx-auto" />
              <div>
                <h4 className="text-base font-black text-slate-900">
                  Exportar Catálogo Completo de Procedimentos
                </h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Descarregue todos os fluxos e regras operacionais atuais em formato JSON compatível com o interpretador VISION.
                </p>
              </div>

              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#00828A] hover:bg-[#006e75] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Descarregar Ficheiro JSON ({flows.length} Fluxos)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
