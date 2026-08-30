import { Flow, FlowNode, FlowValidationSummary, FlowValidationError } from '../types/flow';

export function validateFlow(flow: Flow): FlowValidationSummary {
  const errors: FlowValidationError[] = [];
  const warnings: FlowValidationError[] = [];

  const nodeMap = new Map<string, FlowNode>();
  flow.nodes.forEach((node) => nodeMap.set(node.id, node));

  // 1. Check start node
  const hasStart = Boolean(flow.startNodeId && nodeMap.has(flow.startNodeId));
  if (!hasStart) {
    errors.push({
      type: 'error',
      message: 'O fluxo não possui nó de início (Start Node) definido ou o ID não existe.',
    });
  }

  // 2. Check end nodes (nodes of type 'result' or 'end', or nodes with no next steps)
  const endNodes = flow.nodes.filter(
    (n) => n.type === 'result' || n.type === 'end' || (!n.nextNodeId && (!n.decision || n.decision.options.length === 0))
  );
  const hasEnd = endNodes.length > 0;
  if (!hasEnd) {
    errors.push({
      type: 'error',
      message: 'O fluxo não possui nenhum nó de conclusão / resultado final.',
    });
  }

  // 3. Track reachability and connections from start
  const reachableNodes = new Set<string>();
  const visitedForCycle = new Set<string>();

  function traverse(nodeId: string) {
    if (!nodeId || !nodeMap.has(nodeId)) return;
    if (reachableNodes.has(nodeId)) return;

    reachableNodes.add(nodeId);
    const node = nodeMap.get(nodeId)!;

    // Check linear connection
    if (node.nextNodeId) {
      if (!nodeMap.has(node.nextNodeId)) {
        errors.push({
          nodeId: node.id,
          type: 'error',
          message: `O nó "${node.title}" aponta para um próximo passo inexistente (${node.nextNodeId}).`,
        });
      } else {
        traverse(node.nextNodeId);
      }
    }

    // Check decision branches
    if (node.decision && node.decision.options) {
      if (node.decision.options.length === 0) {
        errors.push({
          nodeId: node.id,
          type: 'error',
          message: `A decisão no nó "${node.title}" não possui opções configuradas.`,
        });
      }

      node.decision.options.forEach((opt) => {
        if (!opt.targetNodeId || !nodeMap.has(opt.targetNodeId)) {
          errors.push({
            nodeId: node.id,
            type: 'error',
            message: `A opção "${opt.label}" no nó "${node.title}" não tem destino válido configurado.`,
          });
        } else {
          traverse(opt.targetNodeId);
        }
      });
    }
  }

  if (flow.startNodeId && nodeMap.has(flow.startNodeId)) {
    traverse(flow.startNodeId);
  }

  // 4. Check for isolated / unreachable nodes
  const isolatedNodes: string[] = [];
  flow.nodes.forEach((node) => {
    if (!reachableNodes.has(node.id)) {
      isolatedNodes.push(node.id);
      warnings.push({
        nodeId: node.id,
        type: 'warning',
        message: `O nó "${node.title}" (${node.id}) está isolado ou inacessível a partir do nó de início.`,
      });
    }
  });

  // 5. Check dead ends (non-result nodes that have no forward link)
  const deadEnds: string[] = [];
  flow.nodes.forEach((node) => {
    if (node.type !== 'result' && node.type !== 'end') {
      const hasNext = Boolean(node.nextNodeId && nodeMap.has(node.nextNodeId));
      const hasOptions = Boolean(node.decision && node.decision.options && node.decision.options.length > 0);
      if (!hasNext && !hasOptions) {
        deadEnds.push(node.id);
        warnings.push({
          nodeId: node.id,
          type: 'warning',
          message: `O nó "${node.title}" não é um nó de resultado mas não tem próximo passo definido.`,
        });
      }
    }
  });

  // 6. Check SIM / NÃO decisions specifically
  let allDecisionsHandled = true;
  flow.nodes
    .filter((n) => n.type === 'decision' || n.decision)
    .forEach((node) => {
      const opts = node.decision?.options || [];
      const hasSim = opts.some((o) => o.label.toUpperCase().includes('SIM'));
      const hasNao = opts.some((o) => o.label.toUpperCase().includes('NÃO') || o.label.toUpperCase().includes('NAO'));

      if (opts.length < 2) {
        allDecisionsHandled = false;
        warnings.push({
          nodeId: node.id,
          type: 'warning',
          message: `A decisão "${node.title}" tem menos de 2 opções de resposta.`,
        });
      }
    });

  const isValid = errors.length === 0;

  return {
    isValid,
    hasStart,
    hasEnd,
    allNodesConnected: isolatedNodes.length === 0,
    allDecisionsHandled,
    isolatedNodes,
    deadEnds,
    errors,
    warnings,
  };
}
