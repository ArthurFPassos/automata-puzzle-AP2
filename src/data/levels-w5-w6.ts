import type { Level } from '@/types';

// ── MUNDO 5 · LINGUAGENS ───────────────────────────────────────────────────

const world5: Level[] = [
  {
    id: 21, world: 5, name: 'O Que é uma Linguagem?', difficulty: 2,
    concept: 'Linguagem formal L(M): conjunto de todas as strings que um autômato aceita.',
    story: 'A linguagem de um autômato é como um "dicionário" de entradas válidas.',
    question: 'Este autômato aceita QUALQUER string de "a" e "b". Qual é L(M)?',
    pedagogy: 'Conecta formalmente autômatos ao conceito de linguagem regular — define L(M).',
    hint: 'Estado inicial aceitador + auto-transição para tudo = aceita TUDO, inclusive a string vazia!',
    states: [
      { id: 'q0', label: 'q0 ✓', x: 370, y: 220, isInitial: true, isAccept: true },
    ],
    transitions: [
      { from: 'q0', to: 'q0', label: 'a, b' },
    ],
    answer: 'Todas as strings de "a" e "b" (inclusive a vazia ε)',
    options: [
      'Apenas "ab"',
      'Apenas "aa" e "bb"',
      'Todas as strings de "a" e "b" (inclusive a vazia ε)',
      'Nenhuma string',
    ],
  },
  {
    id: 22, world: 5, name: 'Linguagem Vazia ∅', difficulty: 3,
    concept: 'Linguagem vazia (∅): quando o autômato não possui estados de aceitação.',
    story: 'Um autômato sem estados de aceitação rejeita tudo — sua linguagem é o conjunto vazio.',
    question: 'Qual é a linguagem L(M) deste autômato (sem nenhum estado aceitador)?',
    pedagogy: 'Apresenta caso extremo: linguagem vazia — reforça que estados de aceitação são essenciais.',
    hint: 'Se nenhum estado tem círculo duplo, nenhuma string termina em aceitação!',
    states: [
      { id: 'q0', label: 'q0', x: 240, y: 220, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1', x: 520, y: 220, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
    ],
    answer: '∅ — linguagem vazia, não aceita nenhuma string',
    options: [
      'Todos os "a"s: {a, aa, aaa, ...}',
      '∅ — linguagem vazia, não aceita nenhuma string',
      'Apenas a string vazia ε',
      'Qualquer string sobre {a}',
    ],
  },
  {
    id: 23, world: 5, name: 'Expressão Regular', difficulty: 3,
    concept: 'Expressão regular: notação compacta equivalente para descrever linguagens regulares.',
    story: '"ab*" significa: um "a" seguido de zero ou mais "b"s. É uma linguagem regular!',
    question: 'Qual expressão regular descreve a linguagem deste autômato?',
    pedagogy: 'Conecta autômatos às expressões regulares — duas formas equivalentes de descrever L.',
    hint: '"a" uma vez, depois "b" zero ou mais vezes: a seguido de b*',
    states: [
      { id: 'q0', label: 'q0',    x: 190, y: 220, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1 ✓',  x: 490, y: 220, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q1', label: 'b' },
    ],
    answer: 'ab*',
    options: ['a+b', 'ab*', 'a*b', '(ab)*'],
  },
  {
    id: 24, world: 5, name: 'Validação de Email', difficulty: 4,
    concept: 'Autômatos modelam validadores reais: email, CPF, datas, URLs, senhas.',
    story: 'Formulários web usam autômatos para validar endereços de email. Você sabe como?',
    question: 'Qual string é um email VÁLIDO segundo este autômato?',
    pedagogy: 'Aplica linguagens regulares em desenvolvimento de software — contexto real da BNCC.',
    hint: 'Siga as transições: letras → "@" → letras → "." → aceitação!',
    states: [
      { id: 'q0', label: 'Usuário', x: 90,  y: 220, isInitial: true,  isAccept: false },
      { id: 'q1', label: '@ visto', x: 270, y: 220, isInitial: false, isAccept: false },
      { id: 'q2', label: 'Domínio', x: 460, y: 220, isInitial: false, isAccept: false },
      { id: 'q3', label: 'Email ✓', x: 640, y: 220, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q0', label: 'letra' },
      { from: 'q0', to: 'q1', label: '@'     },
      { from: 'q1', to: 'q2', label: 'letra' },
      { from: 'q2', to: 'q2', label: 'letra' },
      { from: 'q2', to: 'q3', label: '.'     },
    ],
    answer: 'ana@oi.br',
    options: ['@oi.br', 'ana@oi', 'ana@oi.br', 'anaoi.br'],
  },
  {
    id: 25, world: 5, name: 'Equivalência de Autômatos', difficulty: 4,
    concept: 'Equivalência: dois autômatos são equivalentes se reconhecem exatamente a mesma linguagem.',
    story: 'Diferentes autômatos podem fazer a mesma coisa! Isso se chama equivalência formal.',
    question: 'Dois autômatos aceitam apenas a string "ab". Eles são equivalentes?',
    pedagogy: 'Introduz equivalência entre autômatos — base para minimização e otimização.',
    hint: 'Dois autômatos são equivalentes se L(M1) = L(M2) — mesmas strings aceitas!',
    states: [
      { id: 'q0', label: 'q0',    x: 150, y: 220, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1',    x: 370, y: 220, isInitial: false, isAccept: false },
      { id: 'q2', label: 'q2 ✓',  x: 590, y: 220, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q1', to: 'q2', label: 'b' },
    ],
    answer: 'Sim — L(M1) = L(M2) = {ab}',
    options: [
      'Sim — L(M1) = L(M2) = {ab}',
      'Não — estruturas diferentes significam linguagens diferentes',
    ],
  },
];

// ── MUNDO 6 · DESAFIOS FINAIS ──────────────────────────────────────────────

const world6: Level[] = [
  {
    id: 26, world: 6, name: 'AFD vs AFND', difficulty: 4,
    concept: 'AFND (Não-determinístico): pode ter múltiplas transições para o mesmo evento num estado.',
    story: 'Um AFD é previsível. Um AFND pode "explorar" múltiplos caminhos simultaneamente!',
    question: 'De q0, com "a", o autômato vai para q1 E q2 ao mesmo tempo. AFD ou AFND?',
    pedagogy: 'Distingue AFD de AFND — introduz o não-determinismo como conceito avançado.',
    hint: 'Em um AFD, cada estado tem NO MÁXIMO uma transição por símbolo do alfabeto!',
    states: [
      { id: 'q0', label: 'q0',    x: 190, y: 220, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1 ✓',  x: 470, y: 130, isInitial: false, isAccept: true  },
      { id: 'q2', label: 'q2',    x: 470, y: 310, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q2', label: 'a' },
    ],
    answer: 'AFND — Não-Determinístico',
    options: ['AFD — Determinístico', 'AFND — Não-Determinístico'],
  },
  {
    id: 27, world: 6, name: 'Minimização', difficulty: 4,
    concept: 'Minimização: remover estados redundantes para obter o menor autômato equivalente.',
    story: 'Estados com comportamento idêntico podem ser fundidos. Autômatos menores = mais eficientes!',
    question: 'q1 e q2 têm comportamento idêntico. Quantos estados tem o autômato MÍNIMO equivalente?',
    pedagogy: 'Apresenta o conceito de minimização — redução de complexidade em teoria dos autômatos.',
    hint: 'q1 e q2 se comportam igual — funda-os em um único estado. Quantos restam?',
    states: [
      { id: 'q0', label: 'q0',    x: 100, y: 220, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1 ✓',  x: 290, y: 220, isInitial: false, isAccept: true  },
      { id: 'q2', label: 'q2 ✓',  x: 480, y: 220, isInitial: false, isAccept: true  },
      { id: 'q3', label: 'q3',    x: 670, y: 220, isInitial: false, isAccept: false },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'a' },
      { from: 'q0', to: 'q2', label: 'b' },
      { from: 'q1', to: 'q3', label: 'a' },
      { from: 'q2', to: 'q3', label: 'a' },
    ],
    answer: '3 estados',
    options: ['2 estados', '3 estados', '4 estados', '5 estados'],
  },
  {
    id: 28, world: 6, name: 'Strings que Terminam em "b"', difficulty: 5,
    concept: 'Síntese: criar um autômato a partir de uma descrição informal da linguagem desejada.',
    story: 'Às vezes você precisa PROJETAR um autômato que aceite exatamente o que você quer.',
    question: 'Este autômato aceita strings que TERMINAM em "b". Qual opção é aceita?',
    pedagogy: 'Síntese de autômatos — competência máxima: do requisito ao modelo formal.',
    hint: 'A string aceita é aquela cujo ÚLTIMO símbolo é "b"!',
    states: [
      { id: 'q0', label: 'q0',    x: 230, y: 220, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'q1 ✓',  x: 540, y: 220, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q0', label: 'a' },
      { from: 'q0', to: 'q1', label: 'b' },
      { from: 'q1', to: 'q0', label: 'a' },
      { from: 'q1', to: 'q1', label: 'b' },
    ],
    answer: '"aab" — termina em "b" ✓',
    options: ['"aba"', '"aab" — termina em "b" ✓', '"bba"', '"aaa"'],
  },
  {
    id: 29, world: 6, name: 'Pipeline de Software', difficulty: 5,
    concept: 'Autômatos modelam fluxos de dados em sistemas de software reais (APIs, backends).',
    story: 'APIs e backends processam dados como autômatos: cada etapa de validação é um estado.',
    question: 'Um dado com "formato inválido" chega ao Parser. Qual estado ele atinge?',
    pedagogy: 'Aplica autômatos em modelagem de sistemas — une teoria a engenharia de software.',
    hint: 'Siga a transição "formato inválido" saindo do estado "Parser"!',
    states: [
      { id: 'q0', label: 'Fila',      x: 80,  y: 220, isInitial: true,  isAccept: false              },
      { id: 'q1', label: 'Parser',    x: 260, y: 220, isInitial: false, isAccept: false              },
      { id: 'q2', label: 'Validação', x: 450, y: 220, isInitial: false, isAccept: false              },
      { id: 'q3', label: 'Salvo ✓',   x: 640, y: 220, isInitial: false, isAccept: true               },
      { id: 'q4', label: 'Erro ✗',    x: 450, y: 370, isInitial: false, isAccept: false, isError: true },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: 'receber'          },
      { from: 'q1', to: 'q2', label: 'parsear'          },
      { from: 'q1', to: 'q4', label: 'formato inválido' },
      { from: 'q2', to: 'q3', label: 'válido'           },
      { from: 'q2', to: 'q4', label: 'inválido'         },
    ],
    answer: 'Erro ✗',
    options: ['Parser', 'Validação', 'Salvo ✓', 'Erro ✗'],
  },
  {
    id: 30, world: 6, name: 'O Grande Desafio 🏆', difficulty: 5,
    concept: 'Integração total: estados, transições, eventos, reconhecimento e linguagens regulares.',
    story: 'Este é o nível final. Use tudo que aprendeu sobre Autômatos Finitos Determinísticos!',
    question: 'Qual sequência leva de S0 a um estado de ACEITAÇÃO?',
    pedagogy: 'Avaliação integradora de todas as competências descritas na BNCC EF09CO03.',
    hint: 'Tente: S0 →(0)→ S1 →(1)→ S3 ✓. Chegou ao estado de aceitação!',
    states: [
      { id: 'q0', label: 'S0',    x: 90,  y: 250, isInitial: true,  isAccept: false },
      { id: 'q1', label: 'S1',    x: 270, y: 140, isInitial: false, isAccept: false },
      { id: 'q2', label: 'S2',    x: 270, y: 360, isInitial: false, isAccept: false },
      { id: 'q3', label: 'S3 ✓',  x: 480, y: 250, isInitial: false, isAccept: true  },
      { id: 'q4', label: 'S4 ✓',  x: 660, y: 140, isInitial: false, isAccept: true  },
    ],
    transitions: [
      { from: 'q0', to: 'q1', label: '0'   },
      { from: 'q0', to: 'q2', label: '1'   },
      { from: 'q1', to: 'q3', label: '1'   },
      { from: 'q2', to: 'q3', label: '0'   },
      { from: 'q3', to: 'q4', label: '0'   },
      { from: 'q4', to: 'q4', label: '0,1' },
    ],
    answer: '0, 1 → chega em S3 ✓',
    options: ['0, 0 → rejeita em S1', '0, 1 → chega em S3 ✓', '1, 1 → rejeita em S2', '1, 0 → chega em S3 ✓'],
  },
];

export { world5, world6 };
