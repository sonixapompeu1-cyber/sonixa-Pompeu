import { Flow, FlowNode } from '../types/flow';
import { validateFlow } from './flowValidator';

export interface ImportResult {
  success: boolean;
  importedFlows: Flow[];
  errors: string[];
  warnings: string[];
}

export function parseJsonFlows(jsonString: string): ImportResult {
  try {
    const parsed = JSON.parse(jsonString);
    const flowList = Array.isArray(parsed) ? parsed : [parsed];

    const validFlows: Flow[] = [];
    const errors: string[] = [];
    const warnings: string[] = [];

    flowList.forEach((item, index) => {
      // Basic normalization
      if (!item.id || !item.title) {
        errors.push(`Item #${index + 1} não tem ID ou Título válido.`);
        return;
      }

      const flow: Flow = {
        id: item.id || `flow_imported_${Date.now()}_${index}`,
        code: item.code || `FLUXO_IMP_${index + 1}`,
        title: item.title || item.titulo || 'Fluxo sem título',
        areaId: item.areaId || (item.area ? item.area.toLowerCase().replace(/\s+/g, '_') : 'outros'),
        areaName: item.areaName || item.area || 'Outros / A classificar',
        topicId: item.topicId || (item.assunto ? item.assunto.toLowerCase().replace(/\s+/g, '_') : 'topic_general'),
        topicTitle: item.topicTitle || item.assunto || item.title,
        description: item.description || item.descricao || '',
        tags: item.tags || ['importado'],
        keywords: item.keywords || [item.title.toLowerCase()],
        startNodeId: item.startNodeId || (item.nodes && item.nodes[0]?.id) || 'n_start',
        nodes: (item.nodes || []).map((n: any, nIdx: number) => ({
          id: n.id || `n_${nIdx + 1}`,
          title: n.title || n.titulo || `Passo ${nIdx + 1}`,
          description: n.description || n.descricao,
          type: n.type || n.tipo || 'action',
          objective: n.objective || n.objetivo,
          whatToDo: n.whatToDo || n.oQueFazer,
          whatToConsult: n.whatToConsult || n.oQueConsultar,
          whatToRecord: n.whatToRecord || n.oQueRegistar,
          whereToCreateCase: n.whereToCreateCase || n.ondeCriar,
          createTask: n.createTask || (n.tarefa ? { queue: n.tarefa.fila || n.tarefa.queue || 'Fila Geral', objective: n.tarefa.objetivo || '' } : undefined),
          routing: n.routing || (n.encaminhamento ? { destination: n.encaminhamento.destino || 'GIL', status: n.encaminhamento.estado || 'Tratamento', isGil: Boolean(n.encaminhamento.destino?.includes('GIL')) } : undefined),
          caseStatus: n.caseStatus || n.estado || 'Tratamento',
          attention: n.attention || n.atencao,
          training: n.training || n.formacao,
          decision: n.decision || n.decisao,
          nextNodeId: n.nextNodeId || n.proximoPasso,
        })),
        estimatedTime: item.estimatedTime || '3 min',
        isVerified: true,
        version: item.version || '1.0',
        lastUpdated: new Date().toISOString().split('T')[0],
      };

      const validation = validateFlow(flow);
      if (!validation.isValid) {
        warnings.push(`Fluxo "${flow.title}": ${validation.errors.map((e) => e.message).join('; ')}`);
      }

      validFlows.push(flow);
    });

    return {
      success: validFlows.length > 0,
      importedFlows: validFlows,
      errors,
      warnings,
    };
  } catch (err: any) {
    return {
      success: false,
      importedFlows: [],
      errors: [`Erro ao analisar JSON: ${err.message}`],
      warnings: [],
    };
  }
}
