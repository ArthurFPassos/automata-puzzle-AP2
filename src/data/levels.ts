import type { Level } from '@/types';

// Convenções dos dados (conferidas pelos testes em src/data/levels.test.ts):
// - `summary` é o texto para o aluno ("O que você aprendeu"); `pedagogy` é nota para o professor.
// - Nas atividades que desenham o próprio diagrama, a tela da fase não repete o desenho.
// - Nas fases de construção, `states`/`transitions` ficam vazios: vale `activity.starter`.
// - A resposta das construções é conferida contra `activity.solution` (equivalência de linguagem).

// ══════════════════════════════════════════════════════════════════
//  MUNDO 1 — FUNDAMENTOS (mecânica: conceitos e identificação)
//  Tipos: quiz, match, identify, select-elements, order, fill-diagram
// ══════════════════════════════════════════════════════════════════

const W1: Level[] = [
  // ── Fase 1: O que é um estado? ──────────────────────────────────
  {
    id: 1, world: 1, name: 'Estados da Lâmpada', difficulty: 1,
    concept: 'Conceito de Estado',
    story: 'Uma lâmpada pode estar em dois estados: desligada ou ligada. Os eventos "ligar" e "desligar" fazem a lâmpada trocar de estado. Como num autômato, ela está sempre em exatamente um estado, nunca "no meio".',
    summary: 'Cada círculo do diagrama é um estado: uma situação em que o sistema pode estar. As setas mostram como um evento (como "ligar") muda o estado.',
    pedagogy: 'Associa "estado" a uma situação de um sistema conhecido antes da definição formal. Os eventos "ligar" e "desligar" preparam a ideia de transição.',
    hint: 'Um estado é uma "foto" do sistema num instante. Em quantas situações diferentes a lâmpada pode estar?',
    states: [
      { id: 'des', label: 'Des', x: 220, y: 230, isInitial: true,  isAccept: false },
      { id: 'lig', label: 'Lig', x: 540, y: 230, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'des', to: 'lig', label: 'ligar' },
      { from: 'lig', to: 'des', label: 'desligar' },
    ],
    activity: {
      type: 'quiz',
      question: 'No diagrama da lâmpada, o que representa cada círculo?',
      options: [
        'Um estado: uma situação em que a lâmpada pode estar',
        'Uma ação: o ato de ligar ou desligar',
        'Uma string: a sequência de eventos',
        'O alfabeto: os símbolos possíveis',
      ],
      answer: 'Um estado: uma situação em que a lâmpada pode estar',
    },
  },

  // ── Fase 2: Identificar estado inicial ──────────────────────────
  {
    id: 2, world: 1, name: 'Ponto de Partida', difficulty: 1,
    concept: 'Estado Inicial',
    story: 'Todo autômato precisa de um ponto de partida: o estado inicial. No diagrama, ele é marcado por uma seta que vem de fora e aponta para ele.',
    summary: 'O estado inicial é marcado por uma seta que vem "de fora" do diagrama. Todo AF começa a leitura nele, e existe exatamente um.',
    pedagogy: 'O aluno identifica visualmente o estado inicial no diagrama.',
    hint: 'Procure a seta que não sai de nenhum estado: ela aponta para o estado inicial.',
    states: [
      { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 400, y: 150, isInitial: false, isAccept: true  },
      { id: 'q2', label: 'q2', x: 400, y: 320, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q2', label: 'b' },
      { from: 'q1', to: 'q1', label: 'a' },
      { from: 'q2', to: 'q2', label: 'b' },
    ],
    activity: {
      type: 'identify',
      instruction: 'Toque no estado INICIAL do autômato abaixo.',
      correctIds: ['q0'],
      maxSelections: 1,
    },
  },

  // ── Fase 3: Identificar estados de aceitação ────────────────────
  {
    id: 3, world: 1, name: 'Estados de Aceitação', difficulty: 1,
    concept: 'Estado de Aceitação',
    story: 'Estados de aceitação (círculo duplo) são as "metas" do autômato: se a leitura da string TERMINAR num deles, a string é aceita. Pode haver mais de um!',
    summary: 'Os estados de aceitação têm círculo duplo. Uma string é aceita quando a leitura termina em um deles; passar por um deles no meio da leitura não basta.',
    pedagogy: 'O aluno diferencia visualmente estados comuns de estados de aceitação (círculo duplo).',
    hint: 'Procure os estados com dois círculos, um dentro do outro.',
    states: [
      { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 400, y: 150, isInitial: false, isAccept: true  },
      { id: 'q2', label: 'q2', x: 400, y: 320, isInitial: false, isAccept: false },
      { id: 'q3', label: 'q3', x: 600, y: 230, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q2', label: 'b' },
      { from: 'q1', to: 'q3', label: 'b' },
      { from: 'q2', to: 'q3', label: 'a' },
    ],
    activity: {
      type: 'identify',
      instruction: 'Toque em TODOS os estados de aceitação (círculo duplo) do autômato.',
      correctIds: ['q1', 'q3'],
    },
  },

  // ── Fase 4: Associar conceitos ───────────────────────────────────
  {
    id: 4, world: 1, name: 'Vocabulário do AF', difficulty: 2,
    concept: 'Componentes Formais: Q, Σ, δ, q0, F',
    story: 'Um autômato é definido formalmente por 5 componentes. Dominar essa notação ajuda a ler qualquer autômato.',
    summary: 'Um AF é definido por 5 componentes: Q (estados), Σ (alfabeto), δ (transições), q0 (estado inicial) e F (estados de aceitação).',
    pedagogy: 'O aluno associa os símbolos formais às suas definições em linguagem natural.',
    hint: 'Q = estados, Σ = alfabeto, δ = função de transição, q0 = inicial, F = aceitação.',
    states: [], transitions: [],
    activity: {
      type: 'match',
      instruction: 'Associe cada símbolo formal à sua definição:',
      pairs: [
        { id: 'Q',  left: 'Q',  right: 'Conjunto finito de todos os estados do autômato' },
        { id: 'S',  left: 'Σ',  right: 'Alfabeto: conjunto de símbolos que o AF pode ler' },
        { id: 'd',  left: 'δ',  right: 'Função de transição: diz para qual estado ir ao ler cada símbolo' },
        { id: 'q0', left: 'q0', right: 'Estado inicial: onde a leitura começa' },
        { id: 'F',  left: 'F',  right: 'Conjunto dos estados de aceitação' },
      ],
    },
  },

  // ── Fase 5: Selecionar caminho ───────────────────────────────────
  {
    id: 5, world: 1, name: 'Caminho da String "ab"', difficulty: 2,
    concept: 'Caminho de uma string',
    story: 'Seguir uma string num diagrama é como traçar um caminho. Descubra por quais estados a string "ab" passa neste autômato.',
    summary: 'Para seguir uma string, comece no estado inicial e siga, símbolo por símbolo, a seta com o rótulo lido. O último estado decide se ela é aceita.',
    pedagogy: 'O aluno rastreia visualmente o caminho de uma string simples antes de formalizar δ*.',
    hint: 'Parta do estado inicial, siga a seta rotulada "a" e depois a seta rotulada "b".',
    states: [
      { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 400, y: 230, isInitial: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 620, y: 230, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q2', label: 'b' },
      { from: 'q0', to: 'q0', label: 'b' },
      { from: 'q1', to: 'q1', label: 'a' },
    ],
    activity: {
      type: 'select-elements',
      instruction: 'Toque, em ordem, nos estados que a string "ab" percorre (do estado inicial ao último).',
      path: ['q0', 'q1', 'q2'],
    },
  },

  // ── Fase 6: Ordenar etapas ───────────────────────────────────────
  {
    id: 6, world: 1, name: 'Ordem das Etapas', difficulty: 2,
    concept: 'Processamento passo a passo',
    story: 'Processar uma string num autômato segue uma sequência rigorosa de passos. A ordem importa!',
    summary: 'Processar uma string é um laço: ler um símbolo, seguir a transição e atualizar o estado, até a string acabar. Só no fim se verifica a aceitação.',
    pedagogy: 'O aluno ordena os passos do processamento, consolidando o procedimento antes de aplicá-lo.',
    hint: 'Primeiro, o ponto de partida; depois, ler, seguir e atualizar para cada símbolo; por último, ver onde terminou.',
    states: [], transitions: [],
    activity: {
      type: 'order',
      instruction: 'Ordene os passos do processamento de uma string num autômato finito:',
      items: [
        'Partir do estado inicial',
        'Ler o próximo símbolo da string (da esquerda para a direita)',
        'Seguir a transição δ(estado atual, símbolo lido)',
        'Atualizar o estado atual para o estado de destino',
        'Repetir os três passos anteriores até a string acabar',
        'Verificar se o estado atual pertence a F (aceitação)',
      ],
    },
  },

  // ── Fase 7: Quiz alfabeto ────────────────────────────────────────
  {
    id: 7, world: 1, name: 'O Alfabeto Σ', difficulty: 2,
    concept: 'Alfabeto e Strings',
    story: 'O alfabeto Σ é o conjunto de símbolos que o autômato sabe ler. Toda string de entrada é formada só por esses símbolos.',
    summary: 'O alfabeto Σ é o conjunto dos símbolos que aparecem nas setas. Os estados (q0, q1…) não fazem parte dele, e uma string é uma sequência de símbolos.',
    pedagogy: 'O aluno reforça o conceito de alfabeto e o distingue de string e de estado.',
    hint: 'Σ é o conjunto de símbolos permitidos. Olhe os rótulos das setas.',
    states: [
      { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 400, y: 230, isInitial: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 620, y: 230, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: '0' },
      { from: 'q1', to: 'q2', label: '1' },
      { from: 'q2', to: 'q2', label: '1' },
      { from: 'q2', to: 'q0', label: '0' },
    ],
    activity: {
      type: 'quiz',
      question: 'Qual é o alfabeto Σ do autômato exibido?',
      options: [
        'Σ = {0, 1}',
        'Σ = {q0, q1, q2}',
        'Σ = {0, 1, q0}',
        'Σ = {"01", "10"}',
      ],
      answer: 'Σ = {0, 1}',
    },
  },

  // ── Fase 8: Completar diagrama ───────────────────────────────────
  {
    id: 8, world: 1, name: 'Monte o Autômato', difficulty: 3,
    concept: 'Estado Inicial e Aceitação',
    story: 'O diagrama está incompleto! As transições já estão lá, mas você precisa definir qual estado é o inicial e quais são de aceitação.',
    summary: 'Marcar o inicial e os de aceitação define a linguagem. Aqui, chega-se a q1 sempre que o último símbolo lido é "a"; por isso q1 é o estado de aceitação.',
    pedagogy: 'O aluno aplica os conceitos de estado inicial e de aceitação para completar um diagrama. Qualquer marcação que reconheça a mesma linguagem é aceita.',
    hint: 'A linguagem tem as strings que terminam com "a". Em qual estado o autômato fica logo depois de ler um "a"?',
    states: [
      { id: 'q0', label: 'q0', x: 200, y: 230, isInitial: false, isAccept: false },
      { id: 'q1', label: 'q1', x: 440, y: 130, isInitial: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 440, y: 330, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q2', label: 'b' },
      { from: 'q1', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q2', label: 'b' },
      { from: 'q2', to: 'q1', label: 'a' },
      { from: 'q2', to: 'q2', label: 'b' },
    ],
    activity: {
      type: 'fill-diagram',
      instruction: 'Este autômato aceita as strings que TERMINAM com "a". Marque o estado inicial e o(s) estado(s) de aceitação.',
      correctInitial: 'q0',
      correctAccept: ['q1'],
    },
  },

  // ── Fase 9: Associar estados a papéis ────────────────────────────
  {
    id: 9, world: 1, name: 'Papéis dos Estados', difficulty: 3,
    concept: 'Tipos de estado: inicial, aceitação e erro',
    story: 'Cada estado num autômato tem um papel. Saber reconhecer esses papéis é essencial para ler diagramas.',
    summary: 'Inicial: seta vinda de fora. Aceitação: círculo duplo. Estado de erro: depois de entrar nele, a string será rejeitada, porque não há caminho de volta para a aceitação.',
    pedagogy: 'O aluno associa estados aos seus papéis, reforçando a leitura de diagramas.',
    hint: 'Seta vinda de fora = inicial. Dois círculos = aceitação. Vermelho = estado de erro.',
    states: [
      { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 400, y: 150, isInitial: false, isAccept: true  },
      { id: 'q2', label: 'q2', x: 400, y: 320, isInitial: false, isAccept: false, isError: true },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q2', label: 'b' },
      { from: 'q1', to: 'q1', label: 'a' },
      { from: 'q2', to: 'q2', label: 'b' },
    ],
    activity: {
      type: 'match',
      instruction: 'Associe cada estado ao seu papel no autômato:',
      pairs: [
        { id: 'r1', left: 'q0', right: 'Estado inicial (seta vinda de fora)' },
        { id: 'r2', left: 'q1', right: 'Estado de aceitação (círculo duplo)' },
        { id: 'r3', left: 'q2', right: 'Estado de erro: não aceita e não tem saída para a aceitação' },
      ],
    },
  },

  // ── Fase 10: Revisão do Mundo 1 ──────────────────────────────────
  {
    id: 10, world: 1, name: 'Revisão: Fundamentos', difficulty: 3,
    concept: 'Revisão: estados, alfabeto, diagrama',
    story: 'Hora de consolidar! Este desafio revisita os conceitos do Mundo 1 numa única questão de síntese.',
    summary: 'Para analisar um autômato: ache o inicial (seta de fora), os de aceitação (círculo duplo) e o alfabeto (rótulos das setas). Depois, siga a string e veja onde ela termina.',
    pedagogy: 'Prática de recuperação: o aluno combina vários conceitos do Mundo 1 numa só análise.',
    hint: 'Estado inicial = seta de fora; aceitação = círculo duplo; alfabeto = símbolos nas setas.',
    states: [
      { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 430, y: 230, isInitial: false, isAccept: true  },
      { id: 'q2', label: 'q2', x: 640, y: 230, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q2', label: 'b' },
      { from: 'q2', to: 'q2', label: 'b' },
    ],
    activity: {
      type: 'quiz',
      question: 'Analisando o autômato: qual afirmação está CORRETA?',
      options: [
        'q0 é inicial, q1 é de aceitação, Σ = {a, b} e "aa" é aceita',
        'q0 é de aceitação, q1 é inicial, Σ = {a, b} e "ab" é aceita',
        'q1 é inicial, q2 é de aceitação e "b" é aceita',
        'Σ = {q0, q1, q2} e "aa" é rejeitada',
      ],
      answer: 'q0 é inicial, q1 é de aceitação, Σ = {a, b} e "aa" é aceita',
    },
  },
];

// ══════════════════════════════════════════════════════════════════
//  MUNDO 2 — RACIOCÍNIO (mecânica: transições e reconhecimento)
//  Tipos: dragdrop, order, select-elements + quiz e identify (intercalados)
// ══════════════════════════════════════════════════════════════════

const W2: Level[] = [
  // ── Fase 11: O que é δ? ─────────────────────────────────────────
  {
    id: 11, world: 2, name: 'A Função de Transição', difficulty: 1,
    concept: 'Função δ: Q × Σ → Q',
    story: 'Uma catraca de ônibus é um autômato! Ela fica Travada até receber uma moeda; então fica Livre e volta a travar quando alguém empurra para passar. A função δ diz para onde ir em cada estado, para cada evento.',
    summary: 'δ(q, a) = p se lê: "no estado q, ao ler o símbolo a, vá para p". Na catraca, os símbolos são eventos (moeda, empurrar): autômatos descrevem comportamentos.',
    pedagogy: 'Abre o Mundo 2 com um quiz (mecânica do Mundo 1) e um sistema real orientado a eventos, ligando δ à descrição de comportamentos (BNCC EF09CO03).',
    hint: 'Leia δ(estado, símbolo) = destino como: "no estado X, ao receber Y, vá para Z".',
    states: [
      { id: 'trav',  label: 'Travada', x: 200, y: 230, isInitial: true,  isAccept: false },
      { id: 'livre', label: 'Livre',   x: 520, y: 230, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'trav',  to: 'livre', label: 'moeda' },
      { from: 'livre', to: 'trav',  label: 'empurrar' },
      { from: 'trav',  to: 'trav',  label: 'empurrar' },
      { from: 'livre', to: 'livre', label: 'moeda' },
    ],
    activity: {
      type: 'quiz',
      question: 'Na catraca, o que significa δ(Travada, moeda) = Livre?',
      options: [
        'No estado Travada, ao receber "moeda", a catraca vai para Livre',
        'No estado Livre, ao receber "moeda", a catraca vai para Travada',
        'A catraca começa no estado Livre',
        'O alfabeto da catraca é {Travada, Livre}',
      ],
      answer: 'No estado Travada, ao receber "moeda", a catraca vai para Livre',
    },
  },

  // ── Fase 12: Completar rótulos ────────────────────────────────────
  // As setas com "?" são as lacunas: elas estão em `transitions` (para serem
  // desenhadas) e a atividade esconde o rótulo delas.
  {
    id: 12, world: 2, name: 'Complete as Transições', difficulty: 2,
    concept: 'Completar a função de transição',
    story: 'Algumas setas deste autômato perderam seus rótulos! Coloque os símbolos certos para completar a função de transição.',
    summary: 'Em "número ímpar de a", ler "a" troca entre Par e Ímpar e ler "b" não muda nada. Cada estado "lembra" uma informação: a paridade de "a" lidos.',
    pedagogy: 'Mecânica central do Mundo 2: completar rótulos de transições, aplicando δ diretamente.',
    hint: 'O autômato aceita strings com número ÍMPAR de "a". Ler "a" troca o estado; ler "b" mantém.',
    states: [
      { id: 'par', label: 'Par',   x: 200, y: 230, isInitial: true,  isAccept: false },
      { id: 'imp', label: 'Ímpar', x: 500, y: 230, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'par', to: 'imp', label: 'a' },
      { from: 'imp', to: 'par', label: 'a' },
      { from: 'par', to: 'par', label: 'b' },
      { from: 'imp', to: 'imp', label: 'b' },
    ],
    activity: {
      type: 'dragdrop',
      instruction: 'Coloque os rótulos certos nas setas com "?" (o autômato aceita strings com número ímpar de "a").',
      blanks: [
        { from: 'par', to: 'imp', correctLabel: 'a' },
        { from: 'imp', to: 'par', correctLabel: 'a' },
      ],
      labelPool: ['a', 'b', 'a,b', 'a'],
    },
  },

  // ── Fase 13: Rastrear string ─────────────────────────────────────
  {
    id: 13, world: 2, name: 'Rastreie "010"', difficulty: 2,
    concept: 'δ*: função de transição estendida',
    story: 'A string "010" entra no autômato. Descubra todos os estados visitados durante o processamento, incluindo o inicial e o último.',
    summary: 'δ* aplica δ símbolo por símbolo: δ*(q0, "010") = δ(δ(δ(q0, 0), 1), 0). Aqui o caminho é q0 → q1 → q2 → q3.',
    pedagogy: 'Intercala a mecânica de seleção (Mundo 1) com conteúdo do Mundo 2 (δ*), exigindo raciocínio procedimental.',
    hint: 'Parta de q0: leia 0 → q1, leia 1 → q2, leia 0 → q3. Siga as setas!',
    states: [
      { id: 'q0', label: 'q0', x: 130, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 300, y: 230, isInitial: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 470, y: 230, isInitial: false, isAccept: false },
      { id: 'q3', label: 'q3', x: 640, y: 230, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: '0' },
      { from: 'q0', to: 'q0', label: '1' },
      { from: 'q1', to: 'q1', label: '0' },
      { from: 'q1', to: 'q2', label: '1' },
      { from: 'q2', to: 'q3', label: '0' },
      { from: 'q2', to: 'q2', label: '1' },
      { from: 'q3', to: 'q3', label: '0' },
      { from: 'q3', to: 'q3', label: '1' },
    ],
    activity: {
      type: 'select-elements',
      instruction: 'Toque, em ordem, nos estados visitados ao processar "010" (do inicial ao último).',
      path: ['q0', 'q1', 'q2', 'q3'],
    },
  },

  // ── Fase 14: Completar laços ──────────────────────────────────────
  {
    id: 14, world: 2, name: 'Auto-Transições', difficulty: 2,
    concept: 'Laço: δ(q, a) = q',
    story: 'Algumas transições mantêm o autômato no mesmo estado: são as auto-transições (laços). Complete o autômato com os rótulos certos.',
    summary: 'Uma auto-transição (laço) mantém o autômato no mesmo estado. Em "termina com a", ler "a" leva (ou mantém) em q1, e ler "b" leva (ou mantém) em q0.',
    pedagogy: 'Aprofunda o completar rótulos com laços, um tipo de problema diferente da fase anterior.',
    hint: 'Um laço significa que ler aquele símbolo não muda o estado. Qual símbolo mantém cada estado?',
    states: [
      { id: 'q0', label: 'q0', x: 200, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 500, y: 230, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q0', label: 'b' },
      { from: 'q1', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q0', label: 'b' },
    ],
    activity: {
      type: 'dragdrop',
      instruction: 'Complete os laços deste autômato. Ele aceita as strings que terminam com "a".',
      blanks: [
        { from: 'q0', to: 'q0', correctLabel: 'b' },
        { from: 'q1', to: 'q1', correctLabel: 'a' },
      ],
      labelPool: ['a', 'b', 'ε', 'a,b'],
    },
  },

  // ── Fase 15: Aceita ou rejeita? ─────────────────────────────────
  {
    id: 15, world: 2, name: 'Aceita ou Rejeita?', difficulty: 3,
    concept: 'Aceitação e rejeição de strings',
    story: 'Agora o desafio é decidir: dada uma string, o autômato a aceita ou rejeita? Trace o caminho mentalmente.',
    summary: 'Para decidir, siga a string até o fim: "bba" termina em q1, que é de aceitação. Strings que terminam em "b" acabam em q0 e são rejeitadas.',
    pedagogy: 'Quiz intercalado com conteúdo do Mundo 2, exigindo rastrear δ* mentalmente.',
    hint: 'Trace cada opção a partir de q0 e veja em qual estado ela termina. q1 é o único de aceitação.',
    states: [
      { id: 'q0', label: 'q0', x: 200, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 500, y: 230, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q0', label: 'b' },
      { from: 'q1', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q0', label: 'b' },
    ],
    activity: {
      type: 'quiz',
      question: 'Qual das strings abaixo é ACEITA por este autômato?',
      options: ['"bba"', '"aab"', '"bb"', '"abab"'],
      answer: '"bba"',
    },
  },

  // ── Fase 16: Ordenar passos de δ* ────────────────────────────────
  {
    id: 16, world: 2, name: 'Passo a Passo de δ*', difficulty: 3,
    concept: 'Função de transição estendida δ*',
    story: 'A função δ* aplica δ repetidamente, símbolo por símbolo. Ordene os passos do cálculo de δ*(q0, "ab").',
    summary: 'δ*(q0, "ab") = δ(δ(q0, a), b) = q2: aplica-se δ a cada símbolo, em ordem. Saber se a string é aceita é um passo à parte: verificar se q2 ∈ F.',
    pedagogy: 'A ordenação reforça o procedimento formal de δ* e o separa da verificação de aceitação.',
    hint: 'δ*(q0, "ab") = δ(δ*(q0, "a"), b) = δ(δ(q0, a), b).',
    states: [], transitions: [],
    activity: {
      type: 'order',
      instruction: 'Ordene os passos para calcular δ*(q0, "ab"), sabendo que δ(q0, a) = q1 e δ(q1, b) = q2:',
      items: [
        'Partir de q0 com a string completa "ab"',
        'Aplicar δ(q0, a) = q1 (lê o primeiro símbolo)',
        'Estado atual passa a ser q1',
        'Aplicar δ(q1, b) = q2 (lê o próximo símbolo)',
        'Estado atual passa a ser q2',
        'String esgotada: δ*(q0, "ab") = q2',
      ],
    },
  },

  // ── Fase 17: Tabela de transição ──────────────────────────────────
  {
    id: 17, world: 2, name: 'Tabela de Transição', difficulty: 3,
    concept: 'Tabela de transição como representação de δ',
    story: 'A tabela de transição representa o mesmo autômato que o diagrama: cada linha é um estado, cada coluna é um símbolo e cada célula diz para onde ir. Desta vez, você só tem a tabela!',
    summary: 'A tabela de transição e o diagrama dizem a mesma coisa. Para seguir uma string na tabela, comece na linha marcada com → e, a cada símbolo, vá para a linha do estado indicado na célula.',
    pedagogy: 'Troca de representação (diagrama → tabela): o aluno lê δ na tabela para decidir a aceitação. O diagrama fica escondido.',
    hint: 'Comece na linha com →. Para cada símbolo, olhe a coluna dele e vá para a linha do estado indicado. * marca a aceitação.',
    states: [
      { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 420, y: 140, isInitial: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 420, y: 320, isInitial: false, isAccept: true  },
      { id: 'q3', label: 'q3', x: 640, y: 230, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q2', label: 'b' },
      { from: 'q1', to: 'q3', label: 'a' },
      { from: 'q1', to: 'q1', label: 'b' },
      { from: 'q2', to: 'q2', label: 'a' },
      { from: 'q2', to: 'q3', label: 'b' },
      { from: 'q3', to: 'q3', label: 'a' },
      { from: 'q3', to: 'q3', label: 'b' },
    ],
    activity: {
      type: 'quiz',
      showTable: true,
      question: 'Usando a tabela, qual string é ACEITA pelo autômato?',
      options: ['"ba"', '"ab"', '"bb"', '"aa"'],
      answer: '"ba"',
    },
  },

  // ── Fase 18: Completar 3 estados ──────────────────────────────────
  {
    id: 18, world: 2, name: 'Três Estados, Duas Letras', difficulty: 4,
    concept: 'Completar autômato com 3 estados e Σ = {a, b}',
    story: 'Um autômato maior: 3 estados e 2 símbolos. Complete as transições que estão sem rótulo.',
    summary: 'Para contar "a" de 3 em 3, cada estado guarda o resto da divisão por 3. Ler "a" avança q0 → q1 → q2 → q0; ler "b" não muda nada.',
    pedagogy: 'Completar rótulos com mais lacunas, exigindo um raciocínio mais longo sobre o que cada estado representa.',
    hint: 'O autômato aceita strings cujo número de "a" é divisível por 3. Cada estado representa o resto da divisão por 3.',
    states: [
      { id: 'q0', label: 'q0', x: 200, y: 230, isInitial: true,  isAccept: true  },
      { id: 'q1', label: 'q1', x: 440, y: 130, isInitial: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 440, y: 330, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q2', label: 'a' },
      { from: 'q2', to: 'q0', label: 'a' },
      { from: 'q0', to: 'q0', label: 'b' },
      { from: 'q1', to: 'q1', label: 'b' },
      { from: 'q2', to: 'q2', label: 'b' },
    ],
    activity: {
      type: 'dragdrop',
      instruction: 'Complete as transições sem rótulo. O autômato aceita strings em que o número de "a" é divisível por 3.',
      blanks: [
        { from: 'q1', to: 'q2', correctLabel: 'a' },
        { from: 'q2', to: 'q0', correctLabel: 'a' },
        { from: 'q1', to: 'q1', correctLabel: 'b' },
      ],
      labelPool: ['a', 'b', 'ε', 'a'],
    },
  },

  // ── Fase 19: Caminho com estados repetidos ────────────────────────
  {
    id: 19, world: 2, name: 'Caminho de "abab"', difficulty: 4,
    concept: 'Rastreamento de δ* com estados repetidos',
    story: 'Agora o caminho passa mais de uma vez pelos mesmos estados. Rastreie a string "abab" com atenção: os estados podem se repetir!',
    summary: 'Um estado pode ser visitado várias vezes: em "abab" o caminho é q0 → q1 → q2 → q1 → q2. O autômato só "lembra" o estado atual, não o caminho inteiro.',
    pedagogy: 'Variação mais difícil da seleção em ordem: string mais longa e estados revisitados, o que exige acompanhar a sequência, e não um conjunto.',
    hint: '"abab": q0 →(a)→ q1 →(b)→ q2 →(a)→ q1 →(b)→ q2. Você vai tocar em q1 e q2 duas vezes.',
    states: [
      { id: 'q0', label: 'q0', x: 150, y: 300, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 390, y: 140, isInitial: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 630, y: 300, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q0', label: 'b' },
      { from: 'q1', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q2', label: 'b' },
      { from: 'q2', to: 'q1', label: 'a' },
      { from: 'q2', to: 'q0', label: 'b' },
    ],
    activity: {
      type: 'select-elements',
      instruction: 'Toque, em ordem, em todos os estados percorridos ao processar "abab" (incluindo início e fim; um estado pode se repetir).',
      path: ['q0', 'q1', 'q2', 'q1', 'q2'],
    },
  },

  // ── Fase 20: Revisão do Mundo 2 ──────────────────────────────────
  {
    id: 20, world: 2, name: 'Revisão: Raciocínio', difficulty: 4,
    concept: 'Revisão: δ, δ*, aceitação e estado de erro',
    story: 'Desafio final do Mundo 2: leia o diagrama, rastreie as strings e descubra quais são aceitas. Repare no estado de erro!',
    summary: 'Contar símbolos nem sempre basta: "aba" tem dois "a", mas é rejeitada, porque o "b" entre eles leva ao estado de erro. Este autômato aceita as strings em que os "a" vêm em pares seguidos.',
    pedagogy: 'Revisão integradora do Mundo 2 (δ, δ*, aceitação e estado de erro), com um distrator que contradiz a intuição de "contar os a".',
    hint: 'Siga cada string a partir de q0. Cuidado: ler "b" em q1 leva ao estado de erro, de onde não se sai.',
    states: [
      { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: true  },
      { id: 'q1', label: 'q1', x: 430, y: 230, isInitial: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 660, y: 230, isInitial: false, isAccept: false, isError: true },
    ],
    transitions: [
      { from: 'q0', to: 'q0', label: 'b' },
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q0', label: 'a' },
      { from: 'q1', to: 'q2', label: 'b' },
      { from: 'q2', to: 'q2', label: 'a' },
      { from: 'q2', to: 'q2', label: 'b' },
    ],
    activity: {
      type: 'quiz',
      question: 'Trace cada string no autômato. Qual afirmação está CORRETA?',
      options: [
        '"aabb" é aceita: termina em q0, que é de aceitação',
        '"aba" é aceita: tem dois "a"',
        '"a" é aceita: termina em q1',
        '"b" é rejeitada: não tem nenhum "a"',
      ],
      answer: '"aabb" é aceita: termina em q0, que é de aceitação',
    },
  },
];

// ══════════════════════════════════════════════════════════════════
//  MUNDO 3 — CONSTRUÇÃO (mecânica: montagem de autômatos, 3 estágios)
//  Fases 21–23: mark-states | 24–26: add-transitions | 27: quiz |
//  28–30: full-build
// ══════════════════════════════════════════════════════════════════

const W3: Level[] = [
  // ── Fase 21: marcar estados (1) ──────────────────────────────────
  {
    id: 21, world: 3, name: 'Início e Aceitação (1)', difficulty: 2,
    concept: 'Marcar estado inicial e de aceitação',
    story: 'O diagrama está completo: todas as transições já foram definidas. Sua missão: marcar o estado inicial e o de aceitação para que o autômato aceite as strings que terminam com "b".',
    summary: 'Com as mesmas setas, a escolha do inicial e da aceitação muda a linguagem. Aqui, chega-se a q1 sempre que o último símbolo é "b"; por isso ele é o de aceitação.',
    pedagogy: 'Estágio 1 da montagem: o aluno foca nos papéis dos estados, sem se preocupar com as transições.',
    hint: 'O último "b" deve levar a um estado de aceitação. E a string vazia não termina com "b"!',
    states: [], transitions: [],
    activity: {
      type: 'build-automaton',
      stage: 'mark-states',
      instruction: 'Marque o estado INICIAL e o estado de ACEITAÇÃO para que este autômato aceite as strings que terminam com "b".',
      languageDescription: 'Strings sobre {a,b} que terminam com "b"',
      starter: {
        states: [
          { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: false, isAccept: false },
          { id: 'q1', label: 'q1', x: 500, y: 230, isInitial: false, isAccept: false },
        ],
        transitions: [
          { from: 'q0', to: 'q1', label: 'b' },
          { from: 'q1', to: 'q0', label: 'a' },
          { from: 'q0', to: 'q0', label: 'a' },
          { from: 'q1', to: 'q1', label: 'b' },
        ],
      },
      solution: {
        states: [
          { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
          { id: 'q1', label: 'q1', x: 500, y: 230, isInitial: false, isAccept: true  },
        ],
        transitions: [
          { from: 'q0', to: 'q1', label: 'b' },
          { from: 'q1', to: 'q0', label: 'a' },
          { from: 'q0', to: 'q0', label: 'a' },
          { from: 'q1', to: 'q1', label: 'b' },
        ],
      },
      testAccept: ['b', 'ab', 'aab', 'bb'],
      testReject: ['a', 'ba', 'aba', ''],
    },
  },

  // ── Fase 22: marcar estados (2) ──────────────────────────────────
  {
    id: 22, world: 3, name: 'Início e Aceitação (2)', difficulty: 2,
    concept: 'Marcar estados com um estado de erro',
    story: 'Agora o autômato tem 3 estados, e um deles é um estado de erro. Strings válidas: "a", "aa", "aaa"… (um ou mais "a" e nenhum "b").',
    summary: 'Um estado de erro nunca é de aceitação: depois de um "b", nenhuma continuação é válida. Só q1, que significa "li um ou mais a", aceita.',
    pedagogy: 'Variação do mark-states com 3 estados e um estado de erro (armadilha).',
    hint: 'O estado "ainda não li nenhum a" não pode aceitar (a string vazia não vale), e o estado de erro também não.',
    states: [], transitions: [],
    activity: {
      type: 'build-automaton',
      stage: 'mark-states',
      instruction: 'Marque o estado INICIAL e os estados de ACEITAÇÃO para que o autômato reconheça as strings formadas APENAS por "a" (uma ou mais).',
      languageDescription: 'Strings sobre {a,b} formadas apenas por "a" (a+)',
      starter: {
        states: [
          { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: false, isAccept: false },
          { id: 'q1', label: 'q1', x: 420, y: 230, isInitial: false, isAccept: false },
          { id: 'q2', label: 'q2', x: 660, y: 230, isInitial: false, isAccept: false, isError: true },
        ],
        transitions: [
          { from: 'q0', to: 'q1', label: 'a' },
          { from: 'q1', to: 'q1', label: 'a' },
          { from: 'q0', to: 'q2', label: 'b' },
          { from: 'q1', to: 'q2', label: 'b' },
          { from: 'q2', to: 'q2', label: 'a' },
          { from: 'q2', to: 'q2', label: 'b' },
        ],
      },
      solution: {
        states: [
          { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
          { id: 'q1', label: 'q1', x: 420, y: 230, isInitial: false, isAccept: true  },
          { id: 'q2', label: 'q2', x: 660, y: 230, isInitial: false, isAccept: false, isError: true },
        ],
        transitions: [
          { from: 'q0', to: 'q1', label: 'a' },
          { from: 'q1', to: 'q1', label: 'a' },
          { from: 'q0', to: 'q2', label: 'b' },
          { from: 'q1', to: 'q2', label: 'b' },
          { from: 'q2', to: 'q2', label: 'a' },
          { from: 'q2', to: 'q2', label: 'b' },
        ],
      },
      testAccept: ['a', 'aa', 'aaa'],
      testReject: ['', 'b', 'ab', 'ba'],
    },
  },

  // ── Fase 23: marcar estados (3) ──────────────────────────────────
  {
    id: 23, world: 3, name: 'Início e Aceitação: Binário', difficulty: 3,
    concept: 'AFD sobre Σ = {0,1}',
    story: 'Autômato binário! As transições já estão definidas, mas os estados se chamam A e B: o nome não diz o papel. Escolha o inicial e o único estado de aceitação para aceitar as strings que terminam com "1".',
    summary: 'O nome de um estado não importa: B é de aceitação porque se chega nele sempre que o último símbolo lido é "1".',
    pedagogy: 'Último mark-states, com alfabeto binário e nomes de estado sem pista (A e B).',
    hint: 'Strings que terminam com 1: o estado de aceitação é aquele em que se chega logo depois de ler "1".',
    states: [], transitions: [],
    activity: {
      type: 'build-automaton',
      stage: 'mark-states',
      instruction: 'Configure o autômato para aceitar as strings binárias que terminam com "1".',
      languageDescription: 'Strings sobre {0,1} que terminam com "1"',
      starter: {
        states: [
          { id: 'A', label: 'A', x: 180, y: 230, isInitial: false, isAccept: false },
          { id: 'B', label: 'B', x: 500, y: 230, isInitial: false, isAccept: false },
        ],
        transitions: [
          { from: 'A', to: 'B', label: '1' },
          { from: 'B', to: 'A', label: '0' },
          { from: 'A', to: 'A', label: '0' },
          { from: 'B', to: 'B', label: '1' },
        ],
      },
      solution: {
        states: [
          { id: 'A', label: 'A', x: 180, y: 230, isInitial: true,  isAccept: false },
          { id: 'B', label: 'B', x: 500, y: 230, isInitial: false, isAccept: true  },
        ],
        transitions: [
          { from: 'A', to: 'B', label: '1' },
          { from: 'B', to: 'A', label: '0' },
          { from: 'A', to: 'A', label: '0' },
          { from: 'B', to: 'B', label: '1' },
        ],
      },
      testAccept: ['1', '01', '11', '001'],
      testReject: ['0', '10', '100', ''],
    },
  },

  // ── Fase 24: adicionar transições (1) ────────────────────────────
  {
    id: 24, world: 3, name: 'Adicione Transições (1)', difficulty: 3,
    concept: 'Construir δ a partir dos estados e da linguagem',
    story: 'Agora os estados ESTÃO definidos (inicial e aceitação marcados), mas faltam as transições. Você tem 4 transições disponíveis: use com sabedoria!',
    summary: 'Em "contém pelo menos um a", q1 significa "já vi um a". Depois de chegar lá, nada tira o autômato de q1: os dois símbolos voltam para ele.',
    pedagogy: 'Estágio 2 da montagem: o aluno decide QUAIS transições criar. O limite de transições força o planejamento.',
    hint: 'Com Σ = {a, b} e 2 estados, um AFD completo tem 2 × 2 = 4 transições: uma por estado e símbolo.',
    states: [], transitions: [],
    activity: {
      type: 'build-automaton',
      stage: 'add-transitions',
      instruction: 'Adicione as transições para que o autômato aceite as strings que contêm pelo menos um "a". Máximo de 4 transições.',
      languageDescription: 'Strings sobre {a,b} que contêm pelo menos um "a"',
      starter: {
        states: [
          { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
          { id: 'q1', label: 'q1', x: 500, y: 230, isInitial: false, isAccept: true  },
        ],
        transitions: [],
      },
      solution: {
        states: [
          { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
          { id: 'q1', label: 'q1', x: 500, y: 230, isInitial: false, isAccept: true  },
        ],
        transitions: [
          { from: 'q0', to: 'q1', label: 'a' },
          { from: 'q0', to: 'q0', label: 'b' },
          { from: 'q1', to: 'q1', label: 'a' },
          { from: 'q1', to: 'q1', label: 'b' },
        ],
      },
      labelPool: ['a', 'b'],
      maxTransitions: 4,
      testAccept: ['a', 'ab', 'ba', 'aab'],
      testReject: ['', 'b', 'bb', 'bbb'],
    },
  },

  // ── Fase 25: adicionar transições (2) ────────────────────────────
  {
    id: 25, world: 3, name: 'Adicione Transições (2)', difficulty: 3,
    concept: 'AFD: strings terminando com "ab"',
    story: 'Strings que terminam com "ab" precisam de um autômato que "lembre" o final já lido. Você tem 3 estados e até 6 transições.',
    summary: 'Cada estado guarda o final útil já lido: q0 = nada, q1 = "a", q2 = "ab". Mesmo em q2 é preciso saber para onde ir com o próximo símbolo; sem isso, "abab" seria rejeitada.',
    pedagogy: 'Add-transitions com padrão de sufixo: exige pensar no que cada estado representa, inclusive o estado de aceitação.',
    hint: 'q0 = nada útil ainda; q1 = acabei de ler "a"; q2 = acabei de ler "ab". De q2, um "a" volta para q1 e um "b" volta para q0.',
    states: [], transitions: [],
    activity: {
      type: 'build-automaton',
      stage: 'add-transitions',
      instruction: 'Adicione as transições para que o autômato aceite as strings que TERMINAM com "ab". Máximo de 6 transições.',
      languageDescription: 'Strings sobre {a,b} que terminam com "ab"',
      starter: {
        states: [
          { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
          { id: 'q1', label: 'q1', x: 420, y: 230, isInitial: false, isAccept: false },
          { id: 'q2', label: 'q2', x: 660, y: 230, isInitial: false, isAccept: true  },
        ],
        transitions: [],
      },
      solution: {
        states: [
          { id: 'q0', label: 'q0', x: 180, y: 230, isInitial: true,  isAccept: false },
          { id: 'q1', label: 'q1', x: 420, y: 230, isInitial: false, isAccept: false },
          { id: 'q2', label: 'q2', x: 660, y: 230, isInitial: false, isAccept: true  },
        ],
        transitions: [
          { from: 'q0', to: 'q1', label: 'a' },
          { from: 'q0', to: 'q0', label: 'b' },
          { from: 'q1', to: 'q1', label: 'a' },
          { from: 'q1', to: 'q2', label: 'b' },
          { from: 'q2', to: 'q1', label: 'a' },
          { from: 'q2', to: 'q0', label: 'b' },
        ],
      },
      labelPool: ['a', 'b'],
      maxTransitions: 6,
      testAccept: ['ab', 'aab', 'bab', 'abab'],
      testReject: ['', 'a', 'b', 'ba', 'abb', 'aba'],
    },
  },

  // ── Fase 26: adicionar transições (3) ────────────────────────────
  {
    id: 26, world: 3, name: 'Adicione Transições (3)', difficulty: 4,
    concept: 'AFD: número par de 0s (binário)',
    story: 'Um clássico! Strings binárias com número par de zeros. Você tem 2 estados e 4 transições: o estado guarda a paridade dos zeros lidos.',
    summary: 'Paridade precisa de só 2 estados: Par e Ímpar. O 0 alterna entre eles e o 1 deixa tudo como está (laço).',
    pedagogy: 'Add-transitions com alfabeto binário e semântica de paridade: o "1" exige laços nos dois estados.',
    hint: 'Par = número par de zeros lidos (zero zeros também é par, por isso Par aceita). Ler 0 troca a paridade; ler 1 não muda nada.',
    states: [], transitions: [],
    activity: {
      type: 'build-automaton',
      stage: 'add-transitions',
      instruction: 'Adicione as transições para aceitar as strings binárias com número PAR de 0s (inclusive nenhum 0). Máximo de 4 transições.',
      languageDescription: 'Strings sobre {0,1} com número par de 0s (0, 2, 4, …)',
      starter: {
        states: [
          { id: 'par', label: 'Par',   x: 200, y: 230, isInitial: true,  isAccept: true  },
          { id: 'imp', label: 'Ímpar', x: 500, y: 230, isInitial: false, isAccept: false },
        ],
        transitions: [],
      },
      solution: {
        states: [
          { id: 'par', label: 'Par',   x: 200, y: 230, isInitial: true,  isAccept: true  },
          { id: 'imp', label: 'Ímpar', x: 500, y: 230, isInitial: false, isAccept: false },
        ],
        transitions: [
          { from: 'par', to: 'imp', label: '0' },
          { from: 'imp', to: 'par', label: '0' },
          { from: 'par', to: 'par', label: '1' },
          { from: 'imp', to: 'imp', label: '1' },
        ],
      },
      labelPool: ['0', '1'],
      maxTransitions: 4,
      testAccept: ['', '00', '1', '1001', '0101', '11'],
      testReject: ['0', '000', '01', '10', '1101'],
    },
  },

  // ── Fase 27: quiz conceitual ─────────────────────────────────────
  {
    id: 27, world: 3, name: 'Antes de Construir', difficulty: 4,
    concept: 'Diferença entre AFD e AFND',
    story: 'Antes da construção livre, uma ideia importante: o que torna um autômato determinístico (AFD) ou não determinístico (AFND)?',
    summary: 'No AFD não há escolha: para cada estado e símbolo existe no máximo uma seta (sem nenhuma, a string é rejeitada). No AFND pode haver várias, mas os dois reconhecem as mesmas linguagens.',
    pedagogy: 'Questão conceitual que apresenta o AFND antes da construção livre e reforça a regra do AFD aplicada no construtor.',
    hint: 'AFD: nunca há duas setas com o mesmo símbolo saindo do mesmo estado. AFND: pode haver, e o autômato "escolhe".',
    states: [], transitions: [],
    activity: {
      type: 'quiz',
      question: 'Qual é a principal diferença entre um AFD e um AFND?',
      options: [
        'No AFD, cada par (estado, símbolo) leva a no máximo um estado; no AFND pode levar a vários',
        'O AFD reconhece mais linguagens do que o AFND',
        'O AFND não pode ter estados de aceitação',
        'O AFD não tem estado inicial; o AFND tem vários',
      ],
      answer: 'No AFD, cada par (estado, símbolo) leva a no máximo um estado; no AFND pode levar a vários',
    },
  },

  // ── Fase 28: construção livre (1) ────────────────────────────────
  {
    id: 28, world: 3, name: 'Construção Livre (1)', difficulty: 4,
    concept: 'Construir AFD: strings que começam com "a"',
    story: 'Você tem estados em branco e símbolos à disposição. Monte do zero um autômato que aceite todas as strings que COMEÇAM com "a".',
    summary: 'Em "começa com a", só o primeiro símbolo decide. Depois dele, o autômato fica parado num estado de aceitação ou num estado de erro, pois o resto da string não importa.',
    pedagogy: 'Estágio 3, fase 1: linguagem simples para apresentar a construção livre.',
    hint: 'Crie um estado "começou com a" que aceita e não sai mais. Se o primeiro símbolo for "b", a string já está perdida: deixe sem seta ou use um estado de erro.',
    states: [], transitions: [],
    activity: {
      type: 'build-automaton',
      stage: 'full-build',
      instruction: 'Construa um AFD que aceite as strings sobre {a,b} que COMEÇAM com "a". Defina o estado inicial, os de aceitação e as transições.',
      languageDescription: 'Strings sobre {a,b} que começam com "a"',
      starter: { states: [], transitions: [] },
      solution: {
        states: [
          { id: 'q0', label: 'q0', x: 0, y: 0, isInitial: true,  isAccept: false },
          { id: 'q1', label: 'q1', x: 0, y: 0, isInitial: false, isAccept: true  },
          { id: 'q2', label: 'q2', x: 0, y: 0, isInitial: false, isAccept: false, isError: true },
        ],
        transitions: [
          { from: 'q0', to: 'q1', label: 'a' },
          { from: 'q0', to: 'q2', label: 'b' },
          { from: 'q1', to: 'q1', label: 'a' },
          { from: 'q1', to: 'q1', label: 'b' },
          { from: 'q2', to: 'q2', label: 'a' },
          { from: 'q2', to: 'q2', label: 'b' },
        ],
      },
      labelPool: ['a', 'b'],
      maxTransitions: 8,
      availableStates: 3,
      testAccept: ['a', 'ab', 'aa', 'aba', 'aaa'],
      testReject: ['', 'b', 'ba', 'baa'],
    },
  },

  // ── Fase 29: construção livre (2) ────────────────────────────────
  {
    id: 29, world: 3, name: 'Construção Livre (2)', difficulty: 4,
    concept: 'Construir AFD: números binários pares',
    story: 'Números binários pares são os que terminam em 0 (como 10 = 2 e 110 = 6). Construa um autômato que reconheça esses números. A string vazia não é um número!',
    summary: 'Só o último símbolo importa, então bastam 2 estados. O inicial não aceita, porque a string vazia não representa um número.',
    pedagogy: 'Construção livre com alfabeto binário e linguagem de sufixo; prepara o desafio final.',
    hint: 'Bastam 2 estados: um para "o último símbolo foi 0" (aceita) e outro para "ainda não li nada ou o último foi 1" (inicial, não aceita).',
    states: [], transitions: [],
    activity: {
      type: 'build-automaton',
      stage: 'full-build',
      instruction: 'Construa um AFD que aceite as strings binárias que representam números pares (terminam em "0"). A string vazia deve ser rejeitada.',
      languageDescription: 'Strings sobre {0,1} que terminam com "0" (números binários pares)',
      starter: { states: [], transitions: [] },
      solution: {
        states: [
          { id: 'q0', label: 'q0', x: 0, y: 0, isInitial: true,  isAccept: false },
          { id: 'q1', label: 'q1', x: 0, y: 0, isInitial: false, isAccept: true  },
        ],
        transitions: [
          { from: 'q0', to: 'q1', label: '0' },
          { from: 'q0', to: 'q0', label: '1' },
          { from: 'q1', to: 'q1', label: '0' },
          { from: 'q1', to: 'q0', label: '1' },
        ],
      },
      labelPool: ['0', '1'],
      maxTransitions: 8,
      availableStates: 3,
      testAccept: ['0', '10', '100', '110', '1010'],
      testReject: ['', '1', '11', '101', '111'],
    },
  },

  // ── Fase 30: desafio final ───────────────────────────────────────
  {
    id: 30, world: 3, name: '🏆 Grande Desafio Final', difficulty: 5,
    concept: 'Síntese: AFD que detecta um padrão',
    story: 'Um cofre tem dois botões, A e B, e abre quando alguém aperta A e, logo em seguida, B. Depois de aberto, fica aberto. Construa o autômato do cofre: ele deve aceitar toda sequência que contém "ab".',
    summary: 'Detectar um padrão exige lembrar o pedaço já visto: nada, "a" ou "ab". Ao encontrar "ab", o autômato fica para sempre na aceitação, como o cofre que continua aberto.',
    pedagogy: 'Síntese: construção livre de um AFD de 3 estados para um padrão de substring, num contexto concreto (cofre com botões).',
    hint: 'Você precisa de 3 estados: "nada útil ainda", "acabei de ler a" e "já vi ab" (aceita e não sai mais).',
    states: [], transitions: [],
    activity: {
      type: 'build-automaton',
      stage: 'full-build',
      instruction: 'Construa um AFD que aceite todas as strings sobre {a,b} que contêm "ab" (um "a" seguido imediatamente de "b").',
      languageDescription: 'Strings sobre {a,b} que contêm "ab" como substring',
      starter: { states: [], transitions: [] },
      solution: {
        states: [
          { id: 'q0', label: 'q0', x: 0, y: 0, isInitial: true,  isAccept: false },
          { id: 'q1', label: 'q1', x: 0, y: 0, isInitial: false, isAccept: false },
          { id: 'q2', label: 'q2', x: 0, y: 0, isInitial: false, isAccept: true  },
        ],
        transitions: [
          { from: 'q0', to: 'q1', label: 'a' },
          { from: 'q0', to: 'q0', label: 'b' },
          { from: 'q1', to: 'q1', label: 'a' },
          { from: 'q1', to: 'q2', label: 'b' },
          { from: 'q2', to: 'q2', label: 'a' },
          { from: 'q2', to: 'q2', label: 'b' },
        ],
      },
      labelPool: ['a', 'b'],
      maxTransitions: 8,
      availableStates: 4,
      testAccept: ['ab', 'aab', 'abb', 'bab', 'aba', 'abab'],
      testReject: ['', 'a', 'b', 'ba', 'bba', 'aa', 'bbaa'],
    },
  },
];

export const ALL_LEVELS: Level[] = [...W1, ...W2, ...W3];

export const LEVEL_IDS: number[] = ALL_LEVELS.map(l => l.id);

export const getLevelsByWorld = (worldId: number): Level[] =>
  ALL_LEVELS.filter(l => l.world === worldId);
