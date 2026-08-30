export interface HouseholdMember {
  id: string;
  name: string;
  nif: string;
  relationship: 'Titular' | 'Cônjuge / Unido de Facto' | 'Filho(a)' | 'Ascendente' | 'Outro';
  isAuthorizedRepresentative: boolean;
  birthDate?: string;
  notes?: string;
}

export interface CitizenIdentity {
  isValidated: boolean;
  nif: string;
  birthDate: string;
  fullName: string;
  contractNumber?: string;
  neighborhood?: string;
  address?: string;
  householdMembers: HouseholdMember[];
  selectedPersonNif: string;
  isAuthorizedToAct: boolean;
  blockReason?: string;
  validationTimestamp?: string;
}

export interface GrandezzaScope {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  iconName: string;
  entryNodeId: string;
  flowCount: number;
}

export interface InteractionLogConfig {
  assuntoMotivo: string;
  canal: string;
  comentarios: string;
  tipoInteracao: string;
  detalheInteracao: string;
  motivoInteracao: string;
  requiredFields: string[];
  caseLevel?: 'Fração' | 'Edifício' | 'Ativo' | 'Entidade' | string;
  queue?: string;
  department?: string;
  caseStatus?: string;
}

export interface DecisionNode {
  id: string;
  decisionCode: string; // e.g. "DECISÃO 01", "DECISÃO 02"
  area: string;
  subarea?: string;
  question: string;
  description?: string;
  contextHint?: string;

  // SIM / NÃO Branching
  yesTargetNodeId: string;
  yesLabel?: string; // Default: "SIM"
  yesDescription?: string;

  noTargetNodeId: string;
  noLabel?: string; // Default: "NÃO"
  noDescription?: string;

  // Multi-option alternative if applicable
  customOptions?: {
    id: string;
    label: string;
    description?: string;
    targetNodeId: string;
    variant?: 'primary' | 'secondary' | 'danger' | 'success';
  }[];

  // If node is linked to an official flow
  targetFlowId?: string;
  flowNumber?: number;
  flowCode?: string;

  // Leaf / Outcome definition
  isLeafOutcome?: boolean;
  action?: string;
  result?: string;
  observations?: string;
  necessaryDocumentation?: string[];
  nextProcedure?: string;
  interactionLog?: InteractionLogConfig;
  
  // Training Mode insight
  trainingInsight?: {
    whyNeeded: string;
    rule: string;
    commonError?: string;
    bestPractice?: string;
  };
}

export interface DecisionTrailStep {
  stepIndex: number;
  nodeId: string;
  decisionCode: string;
  area: string;
  subarea?: string;
  question: string;
  answerChosen: string; // "SIM" | "NÃO" | option label
  answerTargetNodeId: string;
  timestamp: string;
}

export interface DecisionNavState {
  identity: CitizenIdentity;
  currentGrandezzaId?: string;
  currentNodeId: string;
  trail: DecisionTrailStep[];
  selectedFlowId?: string;
  isCompleted: boolean;
  outcomeNode?: DecisionNode;
}

