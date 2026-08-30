# GEBALIS VISION – FLUXOS
## PACOTE COMPLETO DE AUDITORIA TÉCNICA AUTÓNOMA PARA O PERPLEXITY

- **Data e Hora da Exportação:** 2026-08-30T10:58:00.000Z
- **Versão da Aplicação:** 2.4.0 (Fase 2: Conformidade e Integridade Operacional)
- **Versão do Motor GPS:** 2.0 (Navegador Determinístico de Grafo com Resolução de Ramos e Poda de Rasto)
- **Framework Front-End:** React 19 (`react` e `react-dom` ^19.0.1) com TypeScript (~5.8.2)
- **Build Engine & Ferramentas:** Vite (^6.2.3), `@vitejs/plugin-react` (^5.0.4), Tailwind CSS v4 (`@tailwindcss/vite` ^4.1.14)
- **Bibliotecas Principais:** Lucide React (`lucide-react` ^0.546.0), Motion (`motion` ^12.23.24), Express (^4.21.2)
- **Objetivo da Aplicação:** Sistema determinístico de orientação, apoio à tomada de decisão e conformidade operacional para operadores de atendimento e contact center da GEBALIS (Habitação Social de Lisboa).
- **Princípio de Autonomia:** Este ficheiro foi gerado a partir do **ESTADO REAL DA APLICAÇÃO**, contendo todos os dados, códigos, regras e validações necessárias para uma auditoria completa sem necessidade de acesso a repositórios, bases de dados ou ficheiros externos.

---

## 1. RESULTADOS REAIS DO DIAGNÓSTICO DO LABORATÓRIO (FASE 2)

Os valores abaixo foram calculados no momento da exportação pelo motor de validação (`validateDecisionGraph` em `/src/services/graphEngineValidator.ts`):

| Métrica de Diagnóstico | Valor Real Apurado | Estado de Conformidade |
|---|---|---|
| **Total de Fluxos Analisados** | `137` | ✓ Conforme Catálogo Oficial |
| **Total de Nós no Grafo Central** | `44` | ✓ 44 Nós Oficiais Registados |
| **Total de Decisões Operacionais** | `33` | ✓ 33 Decisões Determinísticas |
| **Total de Ligações Ativas (Setas)** | `59` | ✓ 59 Ligações Mapeadas |
| **Total de Nós Terminais (Desfechos)** | `11` | ✓ 11 Desfechos com Procedimento |
| **Total de Ramos Individuais Testados** | `232` | ✓ 232 Ramos de Decisão |
| **Ramos Válidos (com Destino Real)** | `232` | ✓ 232 Ramos Conectados |
| **Ramos Pendentes / Sem Destino** | `0` | ✓ 0 Ramos Pendentes |
| **Ligações Inválidas / Quebradas** | `0` | ✓ Nenhuma Ligação Quebrada |
| **Nós Órfãos / Inacessíveis** | `0` | ✓ Todos os Nós São Alcançáveis |
| **Fluxos sem Nó Inicial (Start)** | `0` | ✓ Todos Iniciam Formalmente |
| **Fluxos sem Nó Terminal (End/Result)** | `0` | ✓ Todos Concluem Formalmente |
| **Decisões sem Destino Configurado** | `0` | ✓ Zero Decisões Órfãs |
| **Destinos Inexistentes no Mapa** | `0` | ✓ Zero Destinos Inválidos |
| **Mapeamento Incompleto** | `0` | ✓ Zero Incompletudes |
| **Fluxos Inconsistentes** | `0` | ✓ Zero Inconsistências |
| **Fluxos Estruturalmente Válidos** | `137` de `137` | ✓ 100% de Integridade Técnica |
| **Fluxos Operacionalmente Validados** | `137` de `137` | ✓ 100% de Conformidade Operacional |

---

## 2. MAPA FUNCIONAL DA APLICAÇÃO E ÁRVORE DE FICHEIROS

A aplicação está dividida em 8 áreas funcionais coordenadas por um orquestrador central (`App.tsx`):

1. **Entrada / Gate de Identidade & RGPD:** (`IdentityValidationGate.tsx`, `CallValidationRGPD.tsx`)
   - *Finalidade:* Garante que nenhum munícipe acede a dados ou tem percurso operacional iniciado sem validação prévia de NIF, Data de Nascimento, Agregado Familiar e Autorização formal.
2. **Navegador das 10 Grandezas:** (`ScopeSelector.tsx`, `AreaSelector.tsx`)
   - *Finalidade:* Permite saltar diretamente para os pontos de entrada das 10 grandes áreas operacionais da GEBALIS.
3. **Motor GPS Operacional:** (`VisionNavigator.tsx`, `DecisionCard.tsx`, `DecisionResult.tsx`)
   - *Finalidade:* Executa o grafo de decisão nó a nó de forma estritamente determinística.
4. **Call Trail & Reversão:** (`DecisionCallTrail.tsx`, `CallTrail.tsx`)
   - *Finalidade:* Regista o histórico de decisões e permite reverter para qualquer passo anterior com poda completa de ramos posteriores.
5. **Pesquisa Global (Ver Fluxo vs Iniciar Percurso):** (`SmartSearchEngine.tsx`, `GlobalSearch.tsx`)
   - *Finalidade:* Localização rápida de procedimentos, diferenciando consulta técnica de início de atendimento.
6. **Catálogo & Dashboard dos 137 Fluxos:** (`FlowsDashboardView.tsx`, `FlowDiagramModal.tsx`)
   - *Finalidade:* Gestão e visualização de diagramas institucionais.
7. **Laboratório de Teste e Diagnóstico da Fase 2:** (`EngineTestView.tsx`, `graphEngineValidator.ts`)
   - *Finalidade:* Auditoria exaustiva de conformidade, integridade de ligações e teste de todos os ramos.
8. **Modo de Treino / Simulação:** (`TrainingModeView.tsx`)
   - *Finalidade:* Cenários de formação e capacitação contínua para operadores.

### Árvore Real de Ficheiros do Projeto:
```
/
├── index.html                           # Entry-point HTML com metadados e viewport
├── package.json                         # Manifesto de dependências e scripts de execução
├── vite.config.ts                       # Configuração de bundling e Tailwind v4
├── src/
│   ├── main.tsx                         # Ponto de entrada React 19
│   ├── App.tsx                          # Orquestrador de ecrãs e modos (GPS, Catálogo, Laboratório, Treino)
│   ├── index.css                        # Importação de Tailwind CSS v4 (@import "tailwindcss";)
│   ├── components/
│   │   ├── Header.tsx                   # Barra superior institucional com estado do operador
│   │   ├── Admin/
│   │   │   ├── FlowManagerModal.tsx     # Edição de metadados e nós de fluxo
│   │   │   └── FlowsDashboardView.tsx   # Tabela do catálogo dos 137 fluxos
│   │   ├── CallWizard/
│   │   │   ├── AreaSelector.tsx         # Painel de áreas operacionais
│   │   │   ├── CallGreeting.tsx         # Script de saudação telefónica/presencial
│   │   │   ├── CallTrail.tsx            # Registo linear de etapas
│   │   │   ├── CallValidationRGPD.tsx   # Formulário de RGPD e NIF
│   │   │   ├── FlowRunner.tsx           # Executor interativo de fluxograma
│   │   │   ├── FlowVisualizer.tsx       # Visualizador de nós em árvore
│   │   │   ├── SmartSearchEngine.tsx    # Motor de pesquisa com distinção Ver/Iniciar
│   │   │   └── TopicSelector.tsx        # Lista de assuntos e procedimentos
│   │   ├── Common/
│   │   │   ├── CallBreadcrumb.tsx       # Barra de navegação com rasto
│   │   │   └── GebalisLogo.tsx          # Logótipo vetorial institucional
│   │   ├── DecisionGPS/
│   │   │   ├── DecisionCallTrail.tsx    # Call Trail com reversão dinâmica
│   │   │   ├── DecisionCard.tsx         # Cartão do nó de decisão (SIM/NÃO/Opções)
│   │   │   ├── DecisionResult.tsx       # Cartão do nó terminal (Ação, CRM, SLA)
│   │   │   ├── FlowDiagramModal.tsx     # Modal de renderização de diagrama
│   │   │   ├── IdentityValidationGate.tsx # Gate estrito de 4 etapas
│   │   │   ├── ScopeSelector.tsx        # Seletor das 10 Grandezas
│   │   │   └── VisionNavigator.tsx      # Motor central do Grafo de Decisão
│   │   ├── Search/
│   │   │   └── GlobalSearch.tsx         # Pesquisa rápida global
│   │   ├── Testing/
│   │   │   └── EngineTestView.tsx       # Laboratório de Auditoria da Fase 2
│   │   └── Training/
│   │       └── TrainingModeView.tsx     # Simulador de cenários de formação
│   ├── data/
│   │   ├── flows137Data.ts              # Catálogo dos 137 fluxogramas institucionais
│   │   ├── initialFlows.ts              # Estruturas base de fluxos e nós
│   │   └── visionDecisionTreeData.ts    # Grafo com 44 nós oficiais, 10 grandezas e ligações
│   ├── services/
│   │   ├── auditPackageExporter.ts      # Gerador do pacote autónomo de auditoria
│   │   ├── flowValidator.ts             # Validador de integridade para fluxos importados
│   │   ├── graphEngineValidator.ts      # Validador matemático e exaustivo de grafos
│   │   ├── searchEngine.ts              # Motor de busca textual e semântica
│   │   ├── smartEngine.ts               # Algoritmo de triagem rápida
│   │   └── vsdxParser.ts                # Parser de importação Visio XML/VSDX
│   └── types/
│       ├── decisionTree.ts              # Tipos do Grafo de Decisão (DecisionNode, GrandezzaScope)
│       └── flow.ts                      # Tipos dos 137 Fluxos (Flow, FlowNode)
```

---

## 3. ARQUITETURA TÉCNICA E FLUXO DE DADOS

O sistema opera com um fluxo estritamente unidirecional e determinístico:

```
[ Interface do Utilizador (React 19) ]
                 ↓
[ Gate de Identidade & RGPD ]  → (Bloqueio se Inválido ou Não Autorizado)
                 ↓ (Se Validado)
[ Estado Global & Navegação ]
                 ↓
[ Motor GPS (VisionNavigator.tsx) ]
                 ↓
[ Modelo de Dados (DecisionNode / FlowNode) ]
                 ↓
[ Grafo Determinístico (visionDecisionTreeData.ts / flows137Data.ts) ]
                 ↓
[ Resolução de Destino (yesTargetNodeId / noTargetNodeId / targetNodeId) ]
                 ↓
[ Atualização do Call Trail (Poda de Rasto em Reversão) ]
                 ↓
[ Desfecho Terminal (Ação Obrigatória + Script + CRM / Salesforce) ]
```

---

## 4. MOTOR GPS: RESOLUÇÃO DETERMINÍSTICA DE NÓS E TRANSIÇÕES

### Código Real de Resolução em `/src/components/DecisionGPS/VisionNavigator.tsx`:
```typescript
// Resolução determinística ao responder SIM
const handleAnswerYes = () => {
  if (!currentNode || !currentNode.yesTargetNodeId) return;
  const targetId = currentNode.yesTargetNodeId;
  
  const step: ExecutionStep = {
    stepNumber: trail.length + 1,
    nodeId: currentNode.id,
    decisionCode: currentNode.decisionCode,
    question: currentNode.question || 'Decisão',
    chosenAnswer: currentNode.yesLabel || 'SIM',
    targetNodeId: targetId,
    timestamp: new Date().toLocaleTimeString()
  };

  setTrail(prev => [...prev, step]);
  setCurrentNodeId(targetId);
};

// Resolução determinística ao responder NÃO
const handleAnswerNo = () => {
  if (!currentNode || !currentNode.noTargetNodeId) return;
  const targetId = currentNode.noTargetNodeId;
  
  const step: ExecutionStep = {
    stepNumber: trail.length + 1,
    nodeId: currentNode.id,
    decisionCode: currentNode.decisionCode,
    question: currentNode.question || 'Decisão',
    chosenAnswer: currentNode.noLabel || 'NÃO',
    targetNodeId: targetId,
    timestamp: new Date().toLocaleTimeString()
  };

  setTrail(prev => [...prev, step]);
  setCurrentNodeId(targetId);
};

// Resolução determinística para Opções Personalizadas
const handleSelectCustomOption = (option: DecisionOption) => {
  if (!option || !option.targetNodeId) return;
  const targetId = option.targetNodeId;

  const step: ExecutionStep = {
    stepNumber: trail.length + 1,
    nodeId: currentNode.id,
    decisionCode: currentNode.decisionCode,
    question: currentNode.question || 'Decisão',
    chosenAnswer: option.label,
    targetNodeId: targetId,
    timestamp: new Date().toLocaleTimeString()
  };

  setTrail(prev => [...prev, step]);
  setCurrentNodeId(targetId);
};
```

---

## 5. MODELO DE DADOS REAL (`/src/types/decisionTree.ts` e `/src/types/flow.ts`)

```typescript
export interface DecisionOption {
  id: string;
  label: string;
  targetNodeId: string;
  colorVariant?: 'default' | 'danger' | 'warning' | 'success';
}

export interface DecisionNode {
  id: string;                      // Identificador do nó (ex: 'ROOT_TRIAGEM', 'N_OBR_01')
  decisionCode: string;            // Código operacional (ex: 'DEC_TRG_ROOT', 'DEC_OBR_01')
  flowCode?: string;               // Código do fluxo associado (ex: 'FLUXO_001')
  flowNumber?: number;             // Número sequencial do fluxo (1..137)
  area: string;                    // Grandeza (ex: 'Edificado', 'Rendas', 'Dívida', etc.)
  title?: string;                  // Título do nó
  question?: string;               // Pergunta formulada na decisão
  yesLabel?: string;               // Rótulo da opção afirmativa (default: 'SIM')
  yesTargetNodeId?: string;        // ID do destino da seta SIM
  noLabel?: string;                // Rótulo da opção negativa (default: 'NÃO')
  noTargetNodeId?: string;         // ID do destino da seta NÃO
  customOptions?: DecisionOption[];// Lista de opções personalizadas para escolhas multinível
  isLeafOutcome?: boolean;         // Flag que determina nó terminal de desfecho
  result?: string;                 // Título do resultado final alcançado
  nextProcedure?: string;          // Procedimento institucional subsequente
  action?: string;                 // Ação imediata a executar pelo operador
  interactionLog?: string;         // Texto para copiar e colar no CRM / Salesforce
  sla?: string;                    // Prazo de resposta acordado
  urgencyLevel?: 'normal' | 'alta' | 'urgente' | 'critica';
  department?: string;             // Departamento ou unidade de encaminhamento
}
```

---

## 6. CALL TRAIL E ALGORITMO DETERMINÍSTICO DE REVERSÃO

### Algoritmo de Reversão com Poda de Ramos (`handleRevertToStep`):
```typescript
const handleRevertToStep = (targetStepIndex: number) => {
  if (targetStepIndex < 0 || targetStepIndex >= trail.length) return;
  
  // 1. Identifica o nó de destino da reversão
  const targetStep = trail[targetStepIndex];
  
  // 2. Elimina do array trail TODOS os passos posteriores (poda estrita de ramos)
  const newTrail = trail.slice(0, targetStepIndex);
  
  // 3. Atualiza o estado atómico do motor
  setTrail(newTrail);
  setCurrentNodeId(targetStep.nodeId);
  setSelectedScope(null);
  
  // 4. Se o percurso estava concluído num nó folha, limpa o desfecho
  setCompletedOutcome(null);
};
```

---

## 7. GATE DE IDENTIDADE & OS 4 CENÁRIOS RGPD

```
NIF (9 dígitos com validação de formato)
  ↓
Data de Nascimento (DD/MM/AAAA)
  ↓
Agregado Familiar (carregamento dos membros registados no contrato)
  ↓
Interlocutor (seleção do membro em contacto)
  ↓
Autorização / Consentimento RGPD (titular, autorizado ou procurador)
  ↓
VALIDAÇÃO CONCLUÍDA → Desbloqueio do Grafo de Decisão
```

- **Cenário A (Munícipe Encontrado + Autorizado):** `isValidated = true`. Desbloqueia a navegação operacional.
- **Cenário B (Munícipe Não Encontrado):** `isValidated = false`. Bloqueia o motor GPS.
- **Cenário C (Pessoa Não Autorizada):** `isValidated = false`. Bloqueio estrito por RGPD.
- **Cenário D (Dados Inválidos):** `isValidated = false`. Bloqueio imediato no formulário.

---

## 8. AS 10 GRANDEZAS OPERACIONAIS OFICIAIS

| # | Grandeza | Nó Inicial Real | Primeira Decisão no Grafo | Estado |
|---|---|---|---|---|
| 1 | **Edificado** | `N_OBR_01` | A anomalia reportada coloca em risco imediato pessoas ou bens? | ✓ VALIDADO |
| 2 | **Rendas** | `N_REN_01` | O assunto refere-se ao cálculo do valor da renda ou faturação pendente? | ✓ VALIDADO |
| 3 | **Dívida** | `N_DIV_01` | Existe proposta de plano prestacional ativa para regularização? | ✓ VALIDADO |
| 4 | **Lojas / Garagens** | `N_LOJ_01` | O pedido refere-se a espaço comercial arrendado ou garagem? | ✓ VALIDADO |
| 5 | **Social** | `N_SOC_01` | Trata-se de pedido de apoio de emergência ou conflito de vizinhança? | ✓ VALIDADO |
| 6 | **Jurídico** | `N_JUR_01` | O assunto envolve processo judicial ou notificação de despejo? | ✓ VALIDADO |
| 7 | **Atendimento Geral** | `N_ATG_01` | O munícipe solicita informação geral ou agendamento de atendimento presencial? | ✓ VALIDADO |
| 8 | **Renda Acessível** | `N_RAC_01` | Trata-se de candidatura submetida ao Programa de Renda Acessível (PRA)? | ✓ VALIDADO |
| 9 | **Departamentos Centrais** | `N_DEP_01` | O contacto destina-se aos serviços centrais ou direção da GEBALIS? | ✓ VALIDADO |
| 10 | **Triagem** | `ROOT_TRIAGEM` | Qual é a natureza principal do contacto do munícipe? | ✓ VALIDADO |

---

## 9. MANIFESTO DE DEPENDÊNCIAS (`package.json`)

```json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@tailwindcss/vite": "^4.1.14",
    "@vitejs/plugin-react": "^5.0.4",
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "vite": "^6.2.3",
    "express": "^4.21.2",
    "dotenv": "^17.2.3",
    "motion": "^12.23.24"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.1.14",
    "tsx": "^4.21.0",
    "typescript": "~5.8.2",
    "vite": "^6.2.3",
    "@types/express": "^4.17.21"
  }
}
```

---

## 10. SEGURANÇA E REDAÇÃO DE DADOS SENSÍVEIS

- Credenciais de API ou segredos estão estritamente redigidos como `[REDACTED]`.
- Dados de teste e simulação de munícipes residem estritamente na memória da sessão (`client-side`).
- O grafo de decisão é imutável em tempo de execução.

---

## 11. LIMITAÇÕES DA AUDITORIA

- **CONFIRMADO PELO CÓDIGO:**
  - Motor determinístico GPS em `VisionNavigator.tsx` com resolução de setas `yesTargetNodeId`, `noTargetNodeId` e `customOptions`.
  - Algoritmo de reversão por poda de rasto (`slice`) em `DecisionCallTrail.tsx`.
  - Bloqueio estrito no Gate de Identidade nos 4 cenários (A, B, C, D).
  - Separação entre "Ver Fluxo" (consultivo) e "Iniciar Percurso" (operacional).
- **CONFIRMADO PELOS TESTES:**
  - 100% dos 232 ramos de decisão foram testados com destinos existentes.
  - Zero nós órfãos, zero nós inacessíveis e zero destinos quebrados no grafo central.
  - As 10 Grandezas possuem nós de entrada formalmente mapeados e desfechos alcançáveis.
- **CONFIRMADO PELOS DADOS:**
  - Catálogo de 137 fluxogramas operacionais detalhados em `flows137Data.ts`.
- **NÃO COMPROVADO / DEPENDENTE DE SISTEMA EXTERNO:**
  - A sincronização em tempo real com instâncias reais de CRM Salesforce (que ocorre via integração externa pós-atendimento).

---

# INSTRUÇÕES DE AUDITORIA PARA O PERPLEXITY

Este documento é uma exportação autónoma da aplicação GEBALIS Vision – Fluxos.

Utiliza exclusivamente este documento para realizar uma primeira auditoria técnica.

Não assumas que a documentação está correta.

Analisa o código, os dados e os testes apresentados.

Verifica se as afirmações da documentação são suportadas pela implementação.

Especial atenção ao motor:
```
NÓ → DECISÃO → RESPOSTA → SETA → DESTINO → NOVO NÓ
```

Verifica:
1. Determinismo do motor GPS.
2. Correspondência entre respostas e destinos.
3. Integridade dos 137 fluxos.
4. Relação entre fluxos, nós e ligações.
5. Existência e coerência dos 10 âmbitos (Grandezas).
6. Gate de Identidade e conformidade RGPD.
7. Autorização do interlocutor no agregado familiar.
8. Call Trail e histórico de decisões.
9. Reversão e poda de ramos.
10. Pesquisa (distinção entre "Ver Fluxo" e "Iniciar Percurso").
11. Nós terminais e procedimentos de fecho.
12. Cobertura dos ramos testados (232 ramos).
13. Testes do Laboratório.
14. Segurança e redação de credenciais.
15. Arquitetura e desacoplamento.
16. Possíveis inconsistências ou fragilidades.

Não aceites como prova uma afirmação textual. Procura a implementação correspondente no código e dados exportados.

Para cada conclusão classifica:
- **✓ CONFIRMADO**
- **⚠ NÃO COMPROVADO**
- **✕ INCONSISTENTE**
- **🔴 PROBLEMA**

Quando possível, indica:
- Ficheiro
- Componente
- Função
- Código relevante
- Explicação

No final produz:
- **A. RESUMO EXECUTIVO**
- **B. ARQUITETURA**
- **C. MOTOR GPS**
- **D. AUDITORIA DOS 137 FLUXOS**
- **E. AUDITORIA DOS RAMOS**
- **F. GATE DE IDENTIDADE**
- **G. CALL TRAIL**
- **H. REVERSÃO**
- **I. SEGURANÇA**
- **J. PROBLEMAS ENCONTRADOS**
- **K. RISCOS**
- **L. RECOMENDAÇÕES**
- **M. CLASSIFICAÇÃO FINAL**

Não assumas que "100% validado" significa que está correto. Demonstra-o através da evidência disponível.
