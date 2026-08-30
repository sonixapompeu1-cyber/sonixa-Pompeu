export type NodeType =
  | 'start'
  | 'action'
  | 'question'
  | 'decision'
  | 'validation'
  | 'query'
  | 'record'
  | 'system'
  | 'task'
  | 'routing'
  | 'alert'
  | 'exception'
  | 'result'
  | 'end';

export interface DecisionOption {
  id: string;
  label: 'SIM' | 'NÃO' | string;
  targetNodeId: string;
  description?: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
}

export interface TaskConfig {
  queue: string; // e.g. "Fila de Adjuntos", "Fila DMAN", "Fila Rendas"
  objective: string;
  infoToInclude?: string;
  priority?: 'Normal' | 'Alta' | 'Urgente' | 'Média' | 'Baixa' | 'Crítica' | string;
}

export interface RoutingConfig {
  destination: string; // e.g. "GIL - Gabinete de Intervenção Local", "DMAN", "DAF", "DIREH"
  status: string; // e.g. "Tratamento", "Aberto", "Concluído"
  necessaryActions?: string;
  isGil?: boolean;
}

export interface TrainingInsight {
  whyNeeded: string;
  rule: string;
  onNoChoice?: string;
  commonError?: string;
  bestPractice?: string;
}

export interface FlowNode {
  id: string;
  title: string;
  description?: string;
  type: NodeType;
  content?: string;
  
  // Operational information blocks
  objective?: string;
  whatToDo?: string;
  whatToConsult?: string; // Systems to consult e.g. "Salesforce - Ficha do Cliente", "SIGA", "Portal Munícipe"
  whatToRecord?: string; // Data to log in the case/ticket
  whereToCreateCase?: 'Fração' | 'Edifício' | 'Ativo' | 'Entidade' | string; // Specific level rule
  createTask?: TaskConfig;
  routing?: RoutingConfig;
  caseStatus?: string; // Salesforce case status
  attention?: {
    condition: string;
    procedureToFollow: string;
    level?: 'warning' | 'danger' | 'info';
  };
  
  // Training Mode info
  training?: TrainingInsight;

  // Flow Navigation & Decision
  decision?: {
    question: string;
    options: DecisionOption[];
  };
  nextNodeId?: string; // For linear steps
  
  // Coordinates for graphical view
  position?: {
    x: number;
    y: number;
  };
}

export interface Flow {
  id: string;
  number?: number; // Real official flow number e.g. 20, 89, 96, 101
  code?: string; // e.g. "FLUXO_089"
  title: string;
  areaId: string;
  areaName: string;
  topicId: string;
  topicTitle: string;
  description?: string;
  intent?: string; // Natural language user intent
  tags: string[];
  keywords: string[];
  synonyms?: string[];
  conditions?: string[];
  debtRelevant?: boolean; // Regra transversal de dívida
  department?: string | null; // e.g. "DMAN", "DAF", "DIREH", "DAJ", "DPA"
  queue?: string | null; // e.g. "Fila de Adjuntos", "Fila DMAN", "Fila Rendas"
  caseLevel?: 'Fração' | 'Edifício' | 'Ativo' | 'Entidade' | string | null;
  status?: string | null; // e.g. "Tratamento", "Concluído"
  conclusion?: string | null;
  observations?: string | null;
  source?: string; // "Fluxograma Vision T1"
  isOfficial?: boolean;
  disambiguationPrompt?: string; // Disambiguation rule when matching with similar flows
  startNodeId: string;
  nodes: FlowNode[];
  estimatedTime?: string;
  isVerified?: boolean;
  version?: string;
  lastUpdated?: string;
}

export interface Area {
  id: string;
  name: string;
  iconName: string;
  description: string;
  color: string;
  flowCount: number;
  featuredTopics: string[];
}

export interface Topic {
  id: string;
  areaId: string;
  title: string;
  description?: string;
  flowCount: number;
  defaultFlowId?: string;
}

export interface ValidationItem {
  id: string;
  label: string;
  checked: boolean;
  required?: boolean;
}

export interface RgpdValidationState {
  status: 'pending' | 'validated' | 'failed';
  nifValidated: boolean;
  birthDateValidated: boolean;
  citizenCardValidated: boolean;
  addressValidated: boolean;
  validationNotes?: string;
  failedReason?: string;
}

export interface HistoryStep {
  stepNumber: number;
  nodeId: string;
  nodeTitle: string;
  nodeType: NodeType;
  decisionTaken?: string;
  timestamp: string;
  notes?: string;
  details?: string;
}

export interface CallSession {
  id: string;
  operatorName: string;
  operatorExtension?: string;
  startTime: Date;
  activeStage: 'greeting' | 'rgpd' | 'area_select' | 'topic_select' | 'flow_execution' | 'completed' | 'blocked_rgpd';
  rgpd: RgpdValidationState;
  selectedAreaId: string | null;
  selectedTopicId: string | null;
  selectedFlowId: string | null;
  currentNodeId: string | null;
  historyTrail: HistoryStep[];
  caseNumber?: string;
  activeCaseLevel?: string;
  notes: string;
  trainingMode: boolean;
  viewMode: 'guided' | 'diagram' | 'technical';
  userQuery?: string;
  detectedIntent?: string;
  isDebtContext?: boolean;
}

export interface SmartMatchCandidate {
  flow: Flow;
  score: number; // 0 - 100
  confidencePercentage: number;
  matchReason: string;
  matchedTokens: string[];
  isDebtRelevant: boolean;
  disambiguationKey?: string;
}

export interface SmartMatchResult {
  query: string;
  detectedIntent: string;
  detectedAreaId?: string;
  detectedAreaName?: string;
  detectedTopicTitle?: string;
  isDebtContext: boolean;
  debtWarningMessage?: string;
  candidates: SmartMatchCandidate[];
  topCandidate?: SmartMatchCandidate;
  requiresDisambiguation: boolean;
  disambiguationQuestion?: {
    question: string;
    options: {
      label: string;
      flowId: string;
      hint: string;
    }[];
  };
}

export interface FlowValidationError {
  nodeId?: string;
  type: 'error' | 'warning';
  message: string;
  field?: string;
}

export interface FlowValidationSummary {
  isValid: boolean;
  hasStart: boolean;
  hasEnd: boolean;
  allNodesConnected: boolean;
  allDecisionsHandled: boolean;
  isolatedNodes: string[];
  deadEnds: string[];
  errors: FlowValidationError[];
  warnings: FlowValidationError[];
}
