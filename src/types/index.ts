// ─── Automaton Graph ──────────────────────────────────────────────────────────

export interface AutomatonState {
  id: string;
  label: string;
  x: number;
  y: number;
  isInitial: boolean;
  isAccept: boolean;
  isError?: boolean;
}

export interface AutomatonTransition {
  from: string;
  to: string;
  label: string;
}

// ─── Level ───────────────────────────────────────────────────────────────────

export interface Level {
  id: number;
  world: number;
  name: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  concept: string;
  story: string;
  question: string;
  pedagogy: string;
  states: AutomatonState[];
  transitions: AutomatonTransition[];
  answer: string;
  options: string[];
  hint: string;
  sequence?: string[];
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
}

// ─── Progress ────────────────────────────────────────────────────────────────

export interface LevelProgress {
  completed: boolean;
  stars: number;       // 1 | 2 | 3
  score: number;       // 0–100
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

// ─── Screens ─────────────────────────────────────────────────────────────────

export type Screen = 'splash' | 'worlds' | 'levels' | 'game' | 'achievements' | 'gdd';
