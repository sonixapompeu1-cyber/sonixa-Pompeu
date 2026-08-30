import { Flow, Area, SmartMatchResult, SmartMatchCandidate } from '../types/flow';

// Synonym and intent lexicon aligned with GEBALIS official vocabulary
const INTENT_DICTIONARY: Record<
  string,
  {
    intentLabel: string;
    areaId: string;
    keywords: string[];
    debtRelevant?: boolean;
    disambiguationKey?: string;
  }
> = {
  guia: {
    intentLabel: 'Pedido de Emissão de Guia de Pagamento',
    areaId: 'area_rendas',
    keywords: ['guia', 'pagar', 'pagamento', 'renda', 'sdd', 'mensal', 'recibo', 'multibanco', 'referencia'],
    debtRelevant: true,
    disambiguationKey: 'guia_pagamento',
  },
  elevador: {
    intentLabel: 'Problema Técnico / Avaria em Elevador',
    areaId: 'area_edificado',
    keywords: ['elevador', 'ascensor', 'parado', 'preso', 'avariado', 'cabine', 'porta', 'dman', 'bombeiros'],
    debtRelevant: false,
    disambiguationKey: 'elevador_avaria',
  },
  infiltracao: {
    intentLabel: 'Reporte de Infiltração / Humidade de Água',
    areaId: 'area_edificado',
    keywords: ['infiltracao', 'agua', 'humidade', 'pinga', 'teto', 'telhado', 'prumada', 'cano', 'fuga'],
    debtRelevant: false,
    disambiguationKey: 'infiltracao_local',
  },
  divida: {
    intentLabel: 'Consulta de Saldo Devedor / Regularização de Dívida',
    areaId: 'area_divida',
    keywords: ['divida', 'saldo devedor', 'atraso', 'mora', 'acordo', 'prestacoes', 'recibos', 'extrato'],
    debtRelevant: true,
    disambiguationKey: 'divida_regularizacao',
  },
  ocupacao: {
    intentLabel: 'Denúncia de Ocupação Indevida / Arrombamento',
    areaId: 'area_juridico',
    keywords: ['ocupacao', 'ocuparam', 'arrombamento', 'porta arrombada', 'invasao', 'indevida', 'policia', 'despejo'],
    debtRelevant: false,
    disambiguationKey: 'ocupacao_denuncia',
  },
  departamento: {
    intentLabel: 'Contacto / Encaminhamento para Direção Central',
    areaId: 'area_departamentos',
    keywords: ['departamento', 'direcao', 'dman', 'dpa', 'direh', 'daj', 'daf', 'falar com'],
    debtRelevant: false,
    disambiguationKey: 'departamentos_contacto',
  },
  contactos: {
    intentLabel: 'Atualização de Contactos do Arrendatário',
    areaId: 'area_geral',
    keywords: ['contacto', 'telefone', 'email', 'morada', 'atualizar', 'dados', 'telemovel'],
    debtRelevant: false,
  },
  renda_acessivel: {
    intentLabel: 'Informações sobre o Programa Renda Acessível (PRA)',
    areaId: 'area_renda_acessivel',
    keywords: ['renda acessivel', 'pra', 'candidatura', 'sorteio', 'concurso', 'habitacao municipal'],
    debtRelevant: false,
  },
  loja_garagem: {
    intentLabel: 'Espaço Comercial ou Parqueamento de Garagem',
    areaId: 'area_lojas_garagens',
    keywords: ['loja', 'garagem', 'portao', 'comando', 'comercio', 'estacionamento', 'lugar', 'fracao comercial'],
    debtRelevant: false,
    disambiguationKey: 'loja_garagem_local',
  },
  vistoria: {
    intentLabel: 'Pedido ou Marcação de Vistoria Técnica',
    areaId: 'area_edificado',
    keywords: ['vistoria', 'inspecao', 'tecnico', 'ver a casa', 'fissuras', 'avaliacao de danos'],
    debtRelevant: false,
  },
  valor_renda: {
    intentLabel: 'Esclarecimento sobre Cálculo e Valor da Renda',
    areaId: 'area_rendas',
    keywords: ['valor da renda', 'calculo', 'quanto pago', 'subiu a renda', 'recálculo', 'agregado'],
    debtRelevant: true,
  },
};

/**
 * Semantic NLP Matching Engine for GEBALIS 137 Flows
 */
export function interpretNaturalLanguage(
  query: string,
  flows: Flow[],
  areas: Area[]
): SmartMatchResult {
  const cleanQuery = query.toLowerCase().trim();
  const tokens = cleanQuery
    .replace(/[^\w\sáàâãéèêíóòôõúç]/gi, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);

  let detectedIntent = 'Consulta de Procedimento Operacional';
  let detectedAreaId: string | undefined;
  let isDebtContext = false;
  let debtWarningMessage: string | undefined;
  let activeDisambiguationKey: string | undefined;

  // 1. Direct Intent Recognition from lexicon
  for (const [key, meta] of Object.entries(INTENT_DICTIONARY)) {
    const hasKeyword = meta.keywords.some(
      (kw) => cleanQuery.includes(kw) || tokens.some((t) => kw.includes(t) && t.length > 2)
    );
    if (hasKeyword || cleanQuery.includes(key)) {
      detectedIntent = meta.intentLabel;
      detectedAreaId = meta.areaId;
      if (meta.debtRelevant) {
        isDebtContext = true;
        debtWarningMessage =
          '⚠️ CONTEXTO DE DÍVIDA: O procedimento envolve verificação de recibos em débito, valores em mora ou extrato de conta corrente.';
      }
      activeDisambiguationKey = meta.disambiguationKey;
      break;
    }
  }

  // 2. Direct flow code / number matcher (e.g. "fluxo 20", "fluxo 89", "fluxo 101")
  const flowNumberMatch = cleanQuery.match(/(?:fluxo|n[ºo]?)\s*(\d+)/i);
  const targetNumber = flowNumberMatch ? parseInt(flowNumberMatch[1], 10) : null;

  // 3. Score every flow
  const candidates: SmartMatchCandidate[] = [];

  flows.forEach((flow) => {
    let score = 0;
    const matchedTokens: string[] = [];
    let matchReason = '';

    const flowTitleLower = flow.title.toLowerCase();
    const flowKeywords = (flow.keywords || []).map((k) => k.toLowerCase());
    const flowSynonyms = (flow.synonyms || []).map((s) => s.toLowerCase());
    const flowDescLower = (flow.description || '').toLowerCase();
    const flowIntentLower = (flow.intent || '').toLowerCase();

    // Check exact number match
    if (targetNumber !== null && flow.number === targetNumber) {
      score += 150;
      matchReason = `Correspondência direta por número oficial de fluxo (${flow.code || flow.number})`;
      matchedTokens.push(`Fluxo ${flow.number}`);
    }

    // Exact phrase match in title
    if (cleanQuery.length > 3 && flowTitleLower.includes(cleanQuery)) {
      score += 100;
      matchReason = 'Correspondência exata no título do procedimento oficial';
      matchedTokens.push(cleanQuery);
    }

    // Keyword & Synonym matches
    flowSynonyms.forEach((syn) => {
      if (cleanQuery.includes(syn) || syn.includes(cleanQuery)) {
        score += 60;
        matchedTokens.push(syn);
      }
    });

    flowKeywords.forEach((kw) => {
      if (cleanQuery.includes(kw)) {
        score += 35;
        matchedTokens.push(kw);
      }
    });

    // Token inspection
    tokens.forEach((token) => {
      if (flowTitleLower.includes(token)) {
        score += 20;
        matchedTokens.push(token);
      }
      if (flowIntentLower.includes(token)) {
        score += 25;
        matchedTokens.push(token);
      }
      if (flowDescLower.includes(token)) {
        score += 10;
        matchedTokens.push(token);
      }
      if (flow.areaName.toLowerCase().includes(token)) {
        score += 15;
      }
    });

    // Area alignment boost
    if (detectedAreaId && flow.areaId === detectedAreaId) {
      score += 20;
    }

    // Contextual debt alignment
    if (flow.debtRelevant && (cleanQuery.includes('dívida') || cleanQuery.includes('divida') || cleanQuery.includes('pagar') || cleanQuery.includes('guia') || cleanQuery.includes('saldo'))) {
      score += 15;
    }

    if (score > 0) {
      // Normalize confidence percentage (max 99%)
      const confidencePercentage = Math.min(99, Math.round((score / 140) * 100));
      if (!matchReason) {
        matchReason = `Identificação semântica por palavras-chave (${matchedTokens.slice(0, 3).join(', ')})`;
      }

      candidates.push({
        flow,
        score,
        confidencePercentage: Math.max(45, confidencePercentage),
        matchReason,
        matchedTokens: Array.from(new Set(matchedTokens)),
        isDebtRelevant: flow.debtRelevant || false,
      });
    }
  });

  // Sort candidates by score descending
  candidates.sort((a, b) => b.score - a.score);

  const topCandidate = candidates[0];
  const detectedArea = areas.find((a) => a.id === detectedAreaId || a.id === topCandidate?.flow.areaId);

  // 4. Build Disambiguation Logic if multiple close candidates exist
  let requiresDisambiguation = false;
  let disambiguationQuestion: SmartMatchResult['disambiguationQuestion'];

  if (activeDisambiguationKey === 'guia_pagamento' || (cleanQuery.includes('guia') && cleanQuery.includes('pagamento'))) {
    requiresDisambiguation = true;
    disambiguationQuestion = {
      question: 'Qual é o contexto específico para a emissão da guia de pagamento?',
      options: [
        {
          label: 'Guia Corrente Mensal (Fluxo 89)',
          flowId: 'fluxo_089',
          hint: 'Pagamento normal de renda corrente sem devolução bancária (Fila de Adjuntos).',
        },
        {
          label: 'Guia por Devolução de SDD / Regularização (Fluxo 101)',
          flowId: 'fluxo_101',
          hint: 'Emissão após falha de Débito Direto ou regularização específica (Fila de Rendas).',
        },
        {
          label: 'Referência Multibanco (Fluxo 90)',
          flowId: 'fluxo_rendas_mb',
          hint: 'Munícipe pretende apenas a entidade e referência para pagar no Multibanco/Homebanking.',
        },
      ],
    };
  } else if (activeDisambiguationKey === 'elevador_avaria' || cleanQuery.includes('elevador')) {
    requiresDisambiguation = true;
    disambiguationQuestion = {
      question: 'Existem pessoas retidas no interior da cabine do elevador?',
      options: [
        {
          label: 'SIM — Pessoas Presas (Fluxo 96 - Emergência)',
          flowId: 'fluxo_096',
          hint: 'Protocolo de Emergência 24h com acionamento de piquete e bombeiros.',
        },
        {
          label: 'NÃO — Apenas Parado / Avariado (Fluxo 20)',
          flowId: 'fluxo_020',
          hint: 'Reporte técnico de conservação geral de elevador.',
        },
      ],
    };
  } else if (activeDisambiguationKey === 'loja_garagem_local' || cleanQuery.includes('loja') || cleanQuery.includes('garagem')) {
    requiresDisambiguation = true;
    disambiguationQuestion = {
      question: 'A situação ocorre no espaço privativo da fração ou numa zona comum do edifício?',
      options: [
        {
          label: 'Fração Comercial Privativa (Nível Fração)',
          flowId: 'fluxo_lojas_502',
          hint: 'Danos ou infiltrações no interior da loja (Fila DPA — Lojas e Património).',
        },
        {
          label: 'Portão ou Garagem Coletiva (Nível Edifício)',
          flowId: 'fluxo_lojas_500',
          hint: 'Avaria em portão comum ou zonas de parqueamento coletivo (Fila DMAN — Garagens).',
        },
      ],
    };
  } else if (candidates.length >= 2 && candidates[0].score - candidates[1].score < 25) {
    // Generic auto-disambiguation between top 2 candidates
    requiresDisambiguation = true;
    disambiguationQuestion = {
      question: 'Qual dos seguintes procedimentos melhor corresponde à pretensão do munícipe?',
      options: candidates.slice(0, 3).map((c) => ({
        label: `${c.flow.title} (${c.flow.code || c.flow.number})`,
        flowId: c.flow.id,
        hint: c.flow.description || c.flow.intent || 'Consultar procedimento oficial.',
      })),
    };
  }

  return {
    query,
    detectedIntent,
    detectedAreaId: detectedArea?.id,
    detectedAreaName: detectedArea?.name,
    isDebtContext,
    debtWarningMessage,
    candidates: candidates.slice(0, 6),
    topCandidate,
    requiresDisambiguation,
    disambiguationQuestion,
  };
}
