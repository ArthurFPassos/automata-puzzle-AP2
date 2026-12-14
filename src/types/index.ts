// ─── Automaton Graph ──────────────────────────────────────────────────────────

export interface AutomatonState {
  id: string;
  label: string;
  x: number;
  y: number;
  isInitial: boolean;
  isAccept: boolean;
  /** Estado de erro (armadilha): não aceita e não tem caminho para a aceitação. */
  isError?: boolean;
}

/**
 * Transição δ(from, label) = to.
 * O jogo usa AFD parcial: se não houver transição para um símbolo, o autômato
 * vai para um estado de erro implícito e a cadeia é rejeitada.
 */
export interface AutomatonTransition {
  from: string;
  to: string;
  label: string;
}

export interface Automaton {
  states: AutomatonState[];
  transitions: AutomatonTransition[];
}

// ─── Activity Type Discriminators ─────────────────────────────────────────────

export type ActivityType =
  | 'quiz'
  | 'match'
  | 'order'
  | 'identify'
  | 'dragdrop'
  | 'fill-diagram'
  | 'select-elements'
  | 'build-automaton';

// ─── Quiz (multiple choice) ────────────────────────────────────────────────────

export interface QuizActivity {
  type: 'quiz';
  question: string;
  /** As opções são embaralhadas ao exibir; a ordem aqui não importa. */
  options: string[];
  answer: string;
  /** Mostra a tabela de transição da fase no lugar do diagrama. */
  showTable?: boolean;
}

// ─── Match (concept <-> definition pairs) ──────────────────────────────────────

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchActivity {
  type: 'match';
  instruction: string;
  pairs: MatchPair[];
}

// ─── Order (sequence steps) ────────────────────────────────────────────────────

export interface OrderActivity {
  type: 'order';
  instruction: string;
  /** Itens na ordem correta (são embaralhados ao exibir). */
  items: string[];
}

// ─── Identify (click elements in diagram) ──────────────────────────────────────

export interface IdentifyActivity {
  type: 'identify';
  instruction: string;
  correctIds: string[];
  /** Limite de seleção. Sem limite, o contador não revela quantas respostas existem. */
  maxSelections?: number;
}

// ─── Drag & Drop (assign labels to transitions) ────────────────────────────────

/**
 * Cada lacuna precisa existir em `level.transitions` (a seta é desenhada com "?")
 * e não pode dividir o par origem→destino com outra transição.
 */
export interface DragDropActivity {
  type: 'dragdrop';
  instruction: string;
  blanks: { from: string; to: string; correctLabel: string }[];
  labelPool: string[];
}

// ─── Fill Diagram (mark initial / accept states) ───────────────────────────────

/**
 * A resposta é conferida por equivalência de linguagem: qualquer marcação que
 * reconheça a mesma linguagem da marcação de referência é aceita.
 */
export interface FillDiagramActivity {
  type: 'fill-diagram';
  instruction: string;
  correctInitial: string;
  correctAccept: string[];
}

// ─── Select Elements (tap the path, in order) ──────────────────────────────────

export interface SelectElementsActivity {
  type: 'select-elements';
  instruction: string;
  /** Sequência de estados visitados, em ordem (estados podem se repetir). */
  path: string[];
}

// ─── Build Automaton (construction, 3 sub-stages) ──────────────────────────────

export type BuildStage = 'mark-states' | 'add-transitions' | 'full-build';

export interface BuildAutomatonActivity {
  type: 'build-automaton';
  instruction: string;
  stage: BuildStage;
  languageDescription: string;
  starter: Automaton;
  /**
   * AFD de referência. A resposta do aluno é aceita quando reconhece exatamente
   * a mesma linguagem (teste de equivalência), não só os casos de exemplo.
   */
  solution: Automaton;
  labelPool?: string[];
  maxTransitions?: number;
  /** Quantidade de estados em branco oferecidos na construção livre. */
  availableStates?: number;
  /** Exemplos mostrados ao aluno; precisam concordar com `solution`. */
  testAccept?: string[];
  testReject?: string[];
}

export type Activity =
  | QuizActivity
  | MatchActivity
  | OrderActivity
  | IdentifyActivity
  | DragDropActivity
  | FillDiagramActivity
  | SelectElementsActivity
  | BuildAutomatonActivity;

// ─── Level ───────────────────────────────────────────────────────────────────

export interface Level {
  id: number;
  world: number;
  name: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  concept: string;
  story: string;
  /** Texto para o aluno, exibido em "O que você aprendeu". */
  summary: string;
  /** Nota de design para o professor (não aparece no jogo). */
  pedagogy: string;
  hint: string;
  /** Diagrama da fase. Nas fases de construção fica vazio: vale `activity.starter`. */
  states: AutomatonState[];
  transitions: AutomatonTransition[];
  activity: Activity;
}

// ─── World ───────────────────────────────────────────────────────────────────

export interface World {
  id: number;
  name: string;
  subtitle: string;
  emoji: string;
  color: string;
  glow: string;
  accent: string;
  mechanicLabel: string;
}

// ─── Progress ────────────────────────────────────────────────────────────────

export interface LevelProgress {
  completed: boolean;
  stars: number;
  score: number;
  noHint: boolean;
}

export type ProgressMap = Record<number, LevelProgress>;

// ─── Achievement ─────────────────────────────────────────────────────────────

export interface Achievement {
  id: string;
  emoji: string;
  title: string;
  desc: string;
  req: (p: ProgressMap) => boolean;
}

// ─── Flashcards ─────────────────────────────────────────────────────────────────

export interface Flashcard {
  id: string;
  world: number;
  term: string;
  definition: string;
  example?: string;
  /** Aprofundamento opcional: tema que nenhuma fase cobra. */
  extra?: boolean;
}

export interface FlashcardProgress {
  mastered: boolean;
  timesSeen: number;
  timesCorrect: number;
  /** Acertos seguidos; o cartão é dominado com 2 acertos seguidos. */
  streak?: number;
}

export type FlashcardProgressMap = Record<string, FlashcardProgress>;

// ─── Screens ─────────────────────────────────────────────────────────────────

export type Screen =
  | 'menu'
  | 'worlds'
  | 'levels'
  | 'game'
  | 'achievements'
  | 'flashcards'
  | 'training';
