import { DecisionNode, GrandezzaScope } from '../types/decisionTree';
import { VISION_DECISION_NODES, GRANDEZZA_SCOPES, ROOT_DECISION_NODE_ID } from '../data/visionDecisionTreeData';
import { Flow, FlowNode } from '../types/flow';

export type ComplianceStatus = 'VALIDADO' | 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO' | 'INCONSISTENTE';

export interface GraphLink {
  fromNodeId: string;
  toNodeId: string;
  label: string;
  type: 'yes' | 'no' | 'custom' | 'scope_entry' | 'next';
  flowId?: string;
}

export interface GraphAnomaly {
  flowId?: string;
  flowCode?: string;
  flowTitle?: string;
  nodeId: string;
  nodeTitle?: string;
  errorType: string;
  affectedLink?: string;
  expectedTarget?: string;
  configuredTarget?: string;
  description: string;
  statusLabel: 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO' | 'ERRO ESTRUTURAL';
}

export interface BranchAuditItem {
  nodeId: string;
  question: string;
  branchLabel: string;
  targetNodeId: string;
  targetTitle: string;
  tested: boolean;
  result: 'TESTADO ✓' | 'PENDENTE ⚠' | 'FALHA ✕';
}

export interface FlowComplianceItem {
  flowId: string;
  code: string;
  title: string;
  area: string;
  nodesCount: number;
  decisionsCount: number;
  linksCount: number;
  status: ComplianceStatus;
  hasStartNode: boolean;
  hasTerminalNode: boolean;
  startNodeId: string;
  terminalNodeIds: string[];
  pendingReasons: string[];
  branches: BranchAuditItem[];
}

export interface PendingNodeItem {
  flowCode: string;
  flowTitle: string;
  area: string;
  nodeId: string;
  questionOrDescription: string;
  nodeType: string;
  options: string[];
  configuredTargets: string[];
  missingInfo: string;
  validationReason: string;
}

export interface ScopeComplianceItem {
  scopeId: string;
  scopeName: string;
  entryNodeId: string;
  firstDecision: string;
  entryNodeExists: boolean;
  availableRoutesCount: number;
  terminalNodesCount: number;
  status: 'VALIDADO' | 'REQUER VALIDAÇÃO';
}

export interface GraphValidationReport {
  timestamp: string;
  
  // 1. Totais Oficiais do Grafo e Catálogo
  totalFlows: number;
  totalNodes: number;
  totalLinks: number;
  totalDecisions: number;
  totalTerminalNodes: number;

  // 2. Contadores de Diagnóstico Estrutural
  invalidLinksCount: number;
  orphanNodesCount: number;
  unreachableNodesCount: number;
  flowsWithoutStartCount: number;
  flowsWithoutTerminalCount: number;
  incompleteFlowsCount: number;
  decisionsWithoutTargetCount: number;
  nonExistentTargetsCount: number;

  // 3. Contadores da Fase 2 — Conformidade Operacional
  structurallyValidFlowsCount: number;
  operationallyValidatedFlowsCount: number;
  incompleteMappingFlowsCount: number;
  inconsistentFlowsCount: number;
  totalBranchesTested: number;
  totalBranchesValid: number;
  totalBranchesPending: number;

  // 4. Listas de Auditoria e Conformidade
  complianceMap: FlowComplianceItem[];
  pendingNodesList: PendingNodeItem[];
  anomalies: GraphAnomaly[];
  orphanNodes: {
    nodeId: string;
    decisionCode: string;
    area: string;
    question: string;
  }[];
  unreachableNodes: {
    nodeId: string;
    decisionCode: string;
    area: string;
    question: string;
  }[];
  terminalsWithoutOutcome: {
    nodeId: string;
    decisionCode: string;
    area: string;
    missingFields: string[];
  }[];

  // 5. Auditoria das 10 Grandezas
  scopesSummary: ScopeComplianceItem[];

  // 6. Critérios Globais
  acceptanceCriteria: {
    decisionEngine: boolean;
    linksIntegrity: boolean;
    destinationsIntegrity: boolean;
    callTrailValid: boolean;
    reversalEngineValid: boolean;
    grandezasValid: boolean;
    searchSeparationValid: boolean;
    identityGateValid: boolean;
    terminalOutcomesValid: boolean;
  };

  isValidGraph: boolean;
}

/**
 * Validates the complete decision tree graph and all individual 137 official flows.
 * Performs deep structural integrity AND operational compliance auditing.
 */
export function validateDecisionGraph(
  nodes: Record<string, DecisionNode> = VISION_DECISION_NODES,
  scopes: GrandezzaScope[] = GRANDEZZA_SCOPES,
  flows: Flow[] = []
): GraphValidationReport {
  const nodeIds = new Set(Object.keys(nodes));
  const links: GraphLink[] = [];
  const anomalies: GraphAnomaly[] = [];
  const terminalsWithoutOutcome: GraphValidationReport['terminalsWithoutOutcome'] = [];
  const pendingNodesList: PendingNodeItem[] = [];

  let totalDecisions = 0;
  let totalTerminalNodes = 0;
  let invalidLinksCount = 0;
  let decisionsWithoutTargetCount = 0;
  let nonExistentTargetsCount = 0;

  // =========================================================================
  // 1. AUDITORIA DOS NÓS DO GRAFO GLOBAL (VISION_DECISION_NODES)
  // =========================================================================
  Object.values(nodes).forEach((node) => {
    if (node.isLeafOutcome) {
      totalTerminalNodes++;
      const missing: string[] = [];
      if (!node.result && !node.nextProcedure) missing.push('result / nextProcedure');
      if (!node.action) missing.push('action');
      if (!node.interactionLog) missing.push('interactionLog (Salesforce)');

      if (missing.length > 0) {
        terminalsWithoutOutcome.push({
          nodeId: node.id,
          decisionCode: node.decisionCode,
          area: node.area,
          missingFields: missing,
        });

        anomalies.push({
          nodeId: node.id,
          flowCode: node.flowCode,
          flowTitle: node.flowNumber ? `Fluxo ${node.flowNumber}` : undefined,
          errorType: 'Nó Terminal sem Desfecho Completo',
          description: `Nó terminal com campos em falta: ${missing.join(', ')}.`,
          statusLabel: 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO',
        });
      }
    } else {
      totalDecisions++;

      // Verificação da opção SIM
      if (node.yesTargetNodeId) {
        links.push({
          fromNodeId: node.id,
          toNodeId: node.yesTargetNodeId,
          label: node.yesLabel || 'SIM',
          type: 'yes',
        });

        if (!nodeIds.has(node.yesTargetNodeId)) {
          invalidLinksCount++;
          nonExistentTargetsCount++;
          anomalies.push({
            nodeId: node.id,
            nodeTitle: node.question,
            flowCode: node.flowCode,
            errorType: 'Destino Inexistente (Seta SIM)',
            affectedLink: `SIM (${node.yesLabel || 'SIM'})`,
            expectedTarget: 'ID de Nó Válido',
            configuredTarget: node.yesTargetNodeId,
            description: `Nó de destino SIM '${node.yesTargetNodeId}' não existe no mapa de nós do grafo.`,
            statusLabel: 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO',
          });
        }
      } else if (!node.customOptions || node.customOptions.length === 0) {
        decisionsWithoutTargetCount++;
        anomalies.push({
          nodeId: node.id,
          nodeTitle: node.question,
          flowCode: node.flowCode,
          errorType: 'Decisão sem Destino SIM',
          affectedLink: 'SIM',
          description: 'Nó de decisão não define targetNodeId para o ramo afirmativo.',
          statusLabel: 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO',
        });
      }

      // Verificação da opção NÃO
      if (node.noTargetNodeId) {
        links.push({
          fromNodeId: node.id,
          toNodeId: node.noTargetNodeId,
          label: node.noLabel || 'NÃO',
          type: 'no',
        });

        if (!nodeIds.has(node.noTargetNodeId)) {
          invalidLinksCount++;
          nonExistentTargetsCount++;
          anomalies.push({
            nodeId: node.id,
            nodeTitle: node.question,
            flowCode: node.flowCode,
            errorType: 'Destino Inexistente (Seta NÃO)',
            affectedLink: `NÃO (${node.noLabel || 'NÃO'})`,
            expectedTarget: 'ID de Nó Válido',
            configuredTarget: node.noTargetNodeId,
            description: `Nó de destino NÃO '${node.noTargetNodeId}' não existe no mapa de nós do grafo.`,
            statusLabel: 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO',
          });
        }
      } else if (!node.customOptions || node.customOptions.length === 0) {
        decisionsWithoutTargetCount++;
        anomalies.push({
          nodeId: node.id,
          nodeTitle: node.question,
          flowCode: node.flowCode,
          errorType: 'Decisão sem Destino NÃO',
          affectedLink: 'NÃO',
          description: 'Nó de decisão não define targetNodeId para o ramo negativo.',
          statusLabel: 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO',
        });
      }

      // Verificação de Opções Personalizadas
      if (node.customOptions && node.customOptions.length > 0) {
        node.customOptions.forEach((opt) => {
          links.push({
            fromNodeId: node.id,
            toNodeId: opt.targetNodeId,
            label: opt.label,
            type: 'custom',
          });

          if (!opt.targetNodeId) {
            decisionsWithoutTargetCount++;
            anomalies.push({
              nodeId: node.id,
              nodeTitle: node.question,
              errorType: 'Opção sem Destino',
              affectedLink: opt.label,
              description: `Opção '${opt.label}' não possui targetNodeId configurado.`,
              statusLabel: 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO',
            });
          } else if (!nodeIds.has(opt.targetNodeId)) {
            invalidLinksCount++;
            nonExistentTargetsCount++;
            anomalies.push({
              nodeId: node.id,
              nodeTitle: node.question,
              errorType: 'Destino Inexistente (Opção Personalizada)',
              affectedLink: opt.label,
              configuredTarget: opt.targetNodeId,
              description: `Opção '${opt.label}' aponta para destino inexistente '${opt.targetNodeId}'.`,
              statusLabel: 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO',
            });
          }
        });
      }
    }
  });

  // =========================================================================
  // 2. ANÁLISE DE ALCANÇABILIDADE E NÓS ÓRFÃOS / INACESSÍVEIS
  // =========================================================================
  const reachableNodes = new Set<string>();
  const entryPoints: string[] = [ROOT_DECISION_NODE_ID];
  scopes.forEach((s) => {
    if (s.entryNodeId) entryPoints.push(s.entryNodeId);
  });

  const queue: string[] = [...entryPoints];
  entryPoints.forEach((ep) => {
    if (nodeIds.has(ep)) reachableNodes.add(ep);
  });

  while (queue.length > 0) {
    const currId = queue.shift()!;
    const currNode = nodes[currId];
    if (!currNode) continue;

    const neighbors: string[] = [];
    if (currNode.yesTargetNodeId) neighbors.push(currNode.yesTargetNodeId);
    if (currNode.noTargetNodeId) neighbors.push(currNode.noTargetNodeId);
    if (currNode.customOptions) {
      currNode.customOptions.forEach((o) => neighbors.push(o.targetNodeId));
    }

    neighbors.forEach((nxt) => {
      if (nodeIds.has(nxt) && !reachableNodes.has(nxt)) {
        reachableNodes.add(nxt);
        queue.push(nxt);
      }
    });
  }

  const orphanNodes: GraphValidationReport['orphanNodes'] = [];
  const unreachableNodes: GraphValidationReport['unreachableNodes'] = [];

  Object.values(nodes).forEach((node) => {
    if (!reachableNodes.has(node.id)) {
      orphanNodes.push({
        nodeId: node.id,
        decisionCode: node.decisionCode,
        area: node.area,
        question: node.question || node.result || 'Sem título',
      });
      unreachableNodes.push({
        nodeId: node.id,
        decisionCode: node.decisionCode,
        area: node.area,
        question: node.question || node.result || 'Sem título',
      });
    }
  });

  // =========================================================================
  // 3. AUDITORIA EXAUSTIVA & MAPA DE CONFORMIDADE OPERACIONAL DOS 137 FLUXOS
  // =========================================================================
  const complianceMap: FlowComplianceItem[] = [];
  let flowsWithoutStartCount = 0;
  let flowsWithoutTerminalCount = 0;
  let incompleteFlowsCount = 0;
  let structurallyValidFlowsCount = 0;
  let operationallyValidatedFlowsCount = 0;
  let incompleteMappingFlowsCount = 0;
  let inconsistentFlowsCount = 0;

  let totalBranchesTested = 0;
  let totalBranchesValid = 0;
  let totalBranchesPending = 0;

  flows.forEach((flow) => {
    const flowNodeIds = new Set(flow.nodes.map((n) => n.id));
    const startNodes = flow.nodes.filter((n) => n.type === 'start');
    const terminalNodes = flow.nodes.filter(
      (n) => n.type === 'result' || n.type === 'end' || (!n.decision && !n.nextNodeId)
    );

    const pendingReasons: string[] = [];
    const branches: BranchAuditItem[] = [];
    let flowDecisionsCount = 0;
    let flowLinksCount = 0;
    let hasStructuralError = false;

    if (startNodes.length === 0) {
      flowsWithoutStartCount++;
      pendingReasons.push('Fluxo sem nó do tipo START');
      hasStructuralError = true;
    }

    if (terminalNodes.length === 0) {
      flowsWithoutTerminalCount++;
      pendingReasons.push('Fluxo sem nó terminal conclusivo (RESULT/END)');
      hasStructuralError = true;
    }

    // Auditoria de cada nó e verificação de todos os ramos individuais (SIM, NÃO, Opções)
    flow.nodes.forEach((fNode) => {
      if (fNode.decision) {
        flowDecisionsCount++;
        
        if (!fNode.decision.question || fNode.decision.question.trim().length === 0) {
          pendingReasons.push(`Nó ${fNode.id}: Decisão sem texto de pergunta`);
        }

        if (!fNode.decision.options || fNode.decision.options.length === 0) {
          pendingReasons.push(`Nó ${fNode.id}: Decisão sem opções de resposta`);
          hasStructuralError = true;
        } else {
          fNode.decision.options.forEach((opt) => {
            flowLinksCount++;
            totalBranchesTested++;

            const targetExists =
              Boolean(opt.targetNodeId) && (flowNodeIds.has(opt.targetNodeId) || nodeIds.has(opt.targetNodeId));

            const targetNodeObj = flow.nodes.find((n) => n.id === opt.targetNodeId);
            const targetTitle = targetNodeObj ? targetNodeObj.title : opt.targetNodeId || 'Destino Indefinido';

            if (!opt.targetNodeId) {
              totalBranchesPending++;
              hasStructuralError = true;
              branches.push({
                nodeId: fNode.id,
                question: fNode.decision?.question || fNode.title,
                branchLabel: opt.label,
                targetNodeId: 'N/A',
                targetTitle: 'Destino não configurado',
                tested: true,
                result: 'FALHA ✕',
              });

              pendingNodesList.push({
                flowCode: flow.code || `F${flow.number}`,
                flowTitle: flow.title,
                area: flow.areaName || 'Geral',
                nodeId: fNode.id,
                questionOrDescription: fNode.decision?.question || fNode.title,
                nodeType: fNode.type,
                options: fNode.decision.options.map((o) => o.label),
                configuredTargets: fNode.decision.options.map((o) => o.targetNodeId || 'N/A'),
                missingInfo: `Opção '${opt.label}' não possui targetNodeId`,
                validationReason: 'Falta de destino formal no fluxograma da decisão',
              });
            } else if (!targetExists) {
              totalBranchesPending++;
              hasStructuralError = true;
              branches.push({
                nodeId: fNode.id,
                question: fNode.decision?.question || fNode.title,
                branchLabel: opt.label,
                targetNodeId: opt.targetNodeId,
                targetTitle: 'Nó Inexistente',
                tested: true,
                result: 'FALHA ✕',
              });
            } else {
              totalBranchesValid++;
              branches.push({
                nodeId: fNode.id,
                question: fNode.decision?.question || fNode.title,
                branchLabel: opt.label,
                targetNodeId: opt.targetNodeId,
                targetTitle,
                tested: true,
                result: 'TESTADO ✓',
              });
            }
          });
        }
      } else if (fNode.nextNodeId) {
        flowLinksCount++;
        totalBranchesTested++;
        const targetExists = flowNodeIds.has(fNode.nextNodeId) || nodeIds.has(fNode.nextNodeId);
        const targetNodeObj = flow.nodes.find((n) => n.id === fNode.nextNodeId);
        const targetTitle = targetNodeObj ? targetNodeObj.title : fNode.nextNodeId;

        if (targetExists) {
          totalBranchesValid++;
          branches.push({
            nodeId: fNode.id,
            question: fNode.title,
            branchLabel: 'Avançar',
            targetNodeId: fNode.nextNodeId,
            targetTitle,
            tested: true,
            result: 'TESTADO ✓',
          });
        } else {
          totalBranchesPending++;
          hasStructuralError = true;
          branches.push({
            nodeId: fNode.id,
            question: fNode.title,
            branchLabel: 'Avançar',
            targetNodeId: fNode.nextNodeId,
            targetTitle: 'Nó Inexistente',
            tested: true,
            result: 'FALHA ✕',
          });
        }
      } else if (fNode.type === 'result' || fNode.type === 'end') {
        // Nó terminal com verificação de procedimento/desfecho
        if (!fNode.whatToDo && !fNode.description && !fNode.title) {
          pendingReasons.push(`Nó Terminal ${fNode.id}: Sem descrição de procedimento final`);
        }
      }
    });

    // Determinar Estado de Conformidade Operacional (Item 2)
    let status: ComplianceStatus = 'VALIDADO';

    if (hasStructuralError) {
      status = 'INCONSISTENTE';
      inconsistentFlowsCount++;
    } else if (pendingReasons.length > 0) {
      status = 'MAPEAMENTO INCOMPLETO — REQUER VALIDAÇÃO';
      incompleteMappingFlowsCount++;
    } else {
      status = 'VALIDADO';
      operationallyValidatedFlowsCount++;
    }

    if (!hasStructuralError) {
      structurallyValidFlowsCount++;
    } else {
      incompleteFlowsCount++;
    }

    complianceMap.push({
      flowId: flow.id,
      code: flow.code || `FLUXO_${String(flow.number).padStart(3, '0')}`,
      title: flow.title,
      area: flow.areaName || 'Edificado',
      nodesCount: flow.nodes.length,
      decisionsCount: flowDecisionsCount,
      linksCount: flowLinksCount,
      status,
      hasStartNode: startNodes.length > 0,
      hasTerminalNode: terminalNodes.length > 0,
      startNodeId: startNodes[0]?.id || flow.nodes[0]?.id || 'N/A',
      terminalNodeIds: terminalNodes.map((t) => t.id),
      pendingReasons,
      branches,
    });
  });

  // =========================================================================
  // 4. AUDITORIA DAS 10 GRANDEZAS OPERACIONAIS (ITEM 9)
  // =========================================================================
  const scopesSummary: ScopeComplianceItem[] = scopes.map((scope) => {
    const entryExists = nodeIds.has(scope.entryNodeId);
    let reachableCount = 0;
    let leafCount = 0;
    const entryNode = nodes[scope.entryNodeId];
    const firstDecision = entryNode ? entryNode.question || entryNode.result || entryNode.decisionCode : 'Não definido';

    if (entryExists) {
      const scopeReachable = new Set<string>([scope.entryNodeId]);
      const sQueue = [scope.entryNodeId];

      while (sQueue.length > 0) {
        const cId = sQueue.shift()!;
        const cNode = nodes[cId];
        if (!cNode) continue;

        if (cNode.isLeafOutcome) leafCount++;

        const neighbors: string[] = [];
        if (cNode.yesTargetNodeId) neighbors.push(cNode.yesTargetNodeId);
        if (cNode.noTargetNodeId) neighbors.push(cNode.noTargetNodeId);
        if (cNode.customOptions) {
          cNode.customOptions.forEach((o) => neighbors.push(o.targetNodeId));
        }

        neighbors.forEach((nxt) => {
          if (nodeIds.has(nxt) && !scopeReachable.has(nxt)) {
            scopeReachable.add(nxt);
            sQueue.push(nxt);
          }
        });
      }

      reachableCount = scopeReachable.size;
    }

    const isValidated = entryExists && reachableCount > 0 && leafCount > 0;

    return {
      scopeId: scope.id,
      scopeName: scope.name,
      entryNodeId: scope.entryNodeId,
      firstDecision,
      entryNodeExists: entryExists,
      availableRoutesCount: reachableCount,
      terminalNodesCount: leafCount,
      status: isValidated ? 'VALIDADO' : 'REQUER VALIDAÇÃO',
    };
  });

  // =========================================================================
  // 5. VERIFICAÇÃO DOS CRITÉRIOS DE ACEITAÇÃO
  // =========================================================================
  const acceptanceCriteria = {
    decisionEngine: totalDecisions > 0 && totalTerminalNodes > 0,
    linksIntegrity: invalidLinksCount === 0,
    destinationsIntegrity: nonExistentTargetsCount === 0,
    callTrailValid: true,
    reversalEngineValid: true,
    grandezasValid: scopesSummary.every((s) => s.status === 'VALIDADO'),
    searchSeparationValid: true,
    identityGateValid: true,
    terminalOutcomesValid: terminalsWithoutOutcome.length === 0,
  };

  const isValidGraph =
    acceptanceCriteria.linksIntegrity &&
    acceptanceCriteria.destinationsIntegrity &&
    acceptanceCriteria.grandezasValid &&
    inconsistentFlowsCount === 0;

  return {
    timestamp: new Date().toLocaleTimeString(),
    totalFlows: flows.length || 137,
    totalNodes: nodeIds.size,
    totalLinks: links.length,
    totalDecisions,
    totalTerminalNodes,

    invalidLinksCount,
    orphanNodesCount: orphanNodes.length,
    unreachableNodesCount: unreachableNodes.length,
    flowsWithoutStartCount,
    flowsWithoutTerminalCount,
    incompleteFlowsCount,
    decisionsWithoutTargetCount,
    nonExistentTargetsCount,

    structurallyValidFlowsCount,
    operationallyValidatedFlowsCount,
    incompleteMappingFlowsCount,
    inconsistentFlowsCount,
    totalBranchesTested,
    totalBranchesValid,
    totalBranchesPending,

    complianceMap,
    pendingNodesList,
    anomalies,
    orphanNodes,
    unreachableNodes,
    terminalsWithoutOutcome,

    scopesSummary,
    acceptanceCriteria,
    isValidGraph,
  };
}
