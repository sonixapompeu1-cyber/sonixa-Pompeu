import { Flow, Area, Topic } from '../types/flow';

export interface SearchResult {
  flow: Flow;
  area?: Area;
  topic?: Topic;
  score: number;
  matchReason: string;
  matchedKeywords: string[];
}

const INTENT_SYNONYMS: Record<string, string[]> = {
  pagar: ['guia', 'referencia mb', 'multibanco', 'pagamento', 'conta corrente', 'divida', 'sdd'],
  divida: ['acordo', 'prestacoes', 'mora', 'saldo devedor', 'regularizacao', 'atraso'],
  elevador: ['ascensor', 'preso', 'parado', 'avariado', 'dman', 'cabine', 'porta encravada'],
  agua: ['entupimento', 'cano', 'infiltracao', 'esgoto', 'sanita', 'prumada', 'humidade'],
  garagem: ['portao', 'comando', 'box', 'estacionamento', 'fracao', 'edificio'],
  contrato: ['renovacao', 'denuncia', 'rescisao', 'transmissao', 'falecimento', 'titularidade'],
  social: ['ajuda', 'carencia', 'vulnerabilidade', 'assistente social', 'idoso', 'isolamento'],
  gil: ['gabinete', 'atendimento presencial', 'bairro', 'tecnico', 'marcacao'],
  rua: ['cml', 'junta', 'jardim', 'arvores', 'competencias', 'via publica'],
};

export function searchFlows(query: string, flows: Flow[], areas: Area[], topics: Topic[]): SearchResult[] {
  if (!query || query.trim().length === 0) return [];

  const rawClean = query.toLowerCase().trim();
  const tokens = rawClean.split(/\s+/).filter((t) => t.length > 1);

  const results: SearchResult[] = [];

  // Expand tokens with synonym mappings
  const expandedTokens = new Set<string>(tokens);
  tokens.forEach((token) => {
    Object.entries(INTENT_SYNONYMS).forEach(([key, syns]) => {
      if (token.includes(key) || key.includes(token)) {
        syns.forEach((s) => expandedTokens.add(s));
      }
      syns.forEach((s) => {
        if (token.includes(s) || s.includes(token)) {
          expandedTokens.add(key);
        }
      });
    });
  });

  flows.forEach((flow) => {
    let score = 0;
    const matchedKeywords: string[] = [];
    let matchReason = '';

    const flowTitleLower = flow.title.toLowerCase();
    const areaNameLower = flow.areaName.toLowerCase();
    const topicTitleLower = flow.topicTitle.toLowerCase();
    const descLower = (flow.description || '').toLowerCase();

    // 1. Exact phrase match in title
    if (flowTitleLower.includes(rawClean)) {
      score += 100;
      matchReason = 'Correspondência direta no título do procedimento';
      matchedKeywords.push(rawClean);
    } else if (topicTitleLower.includes(rawClean)) {
      score += 80;
      matchReason = 'Correspondência direta no assunto';
      matchedKeywords.push(rawClean);
    } else if (areaNameLower.includes(rawClean)) {
      score += 60;
      matchReason = 'Correspondência direta na área de atendimento';
      matchedKeywords.push(rawClean);
    }

    // 2. Token match in title, topic, area, keywords and tags
    tokens.forEach((token) => {
      if (flowTitleLower.includes(token)) {
        score += 30;
        matchedKeywords.push(token);
      }
      if (topicTitleLower.includes(token)) {
        score += 20;
        matchedKeywords.push(token);
      }
      if (areaNameLower.includes(token)) {
        score += 15;
        matchedKeywords.push(token);
      }
      if (flow.tags.some((tag) => tag.toLowerCase().includes(token))) {
        score += 25;
        matchedKeywords.push(token);
      }
      if (flow.keywords.some((kw) => kw.toLowerCase().includes(token))) {
        score += 25;
        matchedKeywords.push(token);
      }
    });

    // 3. Node level deep inspection (operational blocks, actions, systems)
    flow.nodes.forEach((node) => {
      const nodeText = `${node.title} ${node.description || ''} ${node.whatToDo || ''} ${node.whatToConsult || ''} ${node.whereToCreateCase || ''} ${node.createTask?.queue || ''}`.toLowerCase();
      tokens.forEach((token) => {
        if (nodeText.includes(token)) {
          score += 10;
          if (!matchedKeywords.includes(token)) {
            matchedKeywords.push(token);
          }
          if (!matchReason) {
            matchReason = `Ação operacional identificada: "${node.title}"`;
          }
        }
      });
    });

    // 4. Synonym expansion scoring
    expandedTokens.forEach((syn) => {
      if (flowTitleLower.includes(syn) || flow.keywords.some((kw) => kw.includes(syn)) || flow.tags.some((t) => t.includes(syn))) {
        score += 15;
        if (!matchedKeywords.includes(syn)) {
          matchedKeywords.push(syn);
        }
        if (!matchReason) {
          matchReason = `Reconhecimento semântico: "${syn}"`;
        }
      }
    });

    if (score > 0) {
      const area = areas.find((a) => a.id === flow.areaId);
      const topic = topics.find((t) => t.id === flow.topicId);

      results.push({
        flow,
        area,
        topic,
        score,
        matchReason: matchReason || 'Palavras-chave correspondentes',
        matchedKeywords: Array.from(new Set(matchedKeywords)),
      });
    }
  });

  return results.sort((a, b) => b.score - a.score);
}
