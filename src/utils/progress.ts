import type { FlashcardProgress, FlashcardProgressMap, LevelProgress, ProgressMap } from '@/types';

// ─── Armazenamento versionado ─────────────────────────────────────────────────
// Uma chave por tipo de progresso, com versão no nome. Na primeira leitura, os
// dados das chaves antigas são migrados e as chaves antigas, apagadas.

const KEYS = {
  levels: 'automata-puzzle:v3:levels',
  flashcards: 'automata-puzzle:v3:flashcards',
} as const;

const LEGACY_KEYS = {
  levels: ['automata-v2-progress', 'automata-puzzle-v3'],
  flashcards: ['automata-flashcard-progress'],
} as const;

function readJSON(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // armazenamento indisponível (modo privado, cota cheia): o jogo segue sem salvar
  }
}

function removeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // idem
  }
}

function loadWithMigration<T>(key: string, legacy: readonly string[], sanitize: (raw: unknown) => T): T {
  const current = readJSON(key);
  if (current !== null) return sanitize(current);
  for (const old of legacy) {
    const value = readJSON(old);
    if (value !== null) {
      const clean = sanitize(value);
      writeJSON(key, clean);
      removeKey(old);
      return clean;
    }
  }
  return sanitize({});
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const clamp = (n: unknown, min: number, max: number): number =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;

// ─── Progresso das fases ──────────────────────────────────────────────────────

/** Lê o progresso, descartando fases que não existem mais e valores inválidos. */
export function loadLevelProgress(validIds: number[]): ProgressMap {
  const valid = new Set(validIds);
  return loadWithMigration(KEYS.levels, LEGACY_KEYS.levels, raw => {
    const out: ProgressMap = {};
    if (!isRecord(raw)) return out;
    for (const [k, v] of Object.entries(raw)) {
      const id = Number(k);
      if (!valid.has(id) || !isRecord(v) || v.completed !== true) continue;
      out[id] = {
        completed: true,
        stars: Math.round(clamp(v.stars, 1, 3)),
        score: Math.round(clamp(v.score, 0, 100)),
        noHint: v.noHint === true,
      };
    }
    return out;
  });
}

export const saveLevelProgress = (p: ProgressMap): void => writeJSON(KEYS.levels, p);

/**
 * Junta um novo resultado ao progresso: guarda a melhor pontuação e as melhores
 * estrelas, e registra "sem dica" se alguma conclusão foi sem dica.
 * Devolve o mesmo objeto quando nada muda.
 */
export function mergeLevelResult(prev: ProgressMap, levelId: number, entry: LevelProgress): ProgressMap {
  const old = prev[levelId];
  const merged: LevelProgress = {
    completed: true,
    stars: Math.max(old?.stars ?? 0, entry.stars),
    score: Math.max(old?.score ?? 0, entry.score),
    noHint: (old?.noHint ?? false) || entry.noHint,
  };
  if (
    old &&
    old.completed &&
    old.stars === merged.stars &&
    old.score === merged.score &&
    old.noHint === merged.noHint
  ) {
    return prev;
  }
  return { ...prev, [levelId]: merged };
}

// ─── Pontuação ───────────────────────────────────────────────────────────────

export const START_SCORE = 100;
export const HINT_COST = 20;
export const MIN_SCORE = 10;
/** Desconto por erro: 30 pontos, ou 20 depois de usar a dica. */
export const errorPenalty = (hintUsed: boolean): number => (hintUsed ? 20 : 30);

export function scoreToStars(score: number): 1 | 2 | 3 {
  if (score >= 90) return 3;
  if (score >= 60) return 2;
  return 1;
}

// ─── Estatísticas ────────────────────────────────────────────────────────────

export const countCompleted = (p: ProgressMap, levelIds: number[]): number =>
  levelIds.filter(id => p[id]?.completed).length;

export const countStars = (p: ProgressMap, levelIds: number[]): number =>
  levelIds.reduce((sum, id) => sum + (p[id]?.stars ?? 0), 0);

// ─── Progresso dos flashcards ─────────────────────────────────────────────────

export function loadFlashcardProgress(validIds: string[]): FlashcardProgressMap {
  const valid = new Set(validIds);
  return loadWithMigration(KEYS.flashcards, LEGACY_KEYS.flashcards, raw => {
    const out: FlashcardProgressMap = {};
    if (!isRecord(raw)) return out;
    for (const [id, v] of Object.entries(raw)) {
      if (!valid.has(id) || !isRecord(v)) continue;
      const entry: FlashcardProgress = {
        mastered: v.mastered === true,
        timesSeen: Math.round(clamp(v.timesSeen, 0, 1e6)),
        timesCorrect: Math.round(clamp(v.timesCorrect, 0, 1e6)),
        streak: Math.round(clamp(v.streak, 0, 1e6)),
      };
      // dados antigos não tinham "streak": um cartão já dominado conta como 2 seguidos
      if (v.streak === undefined && entry.mastered) entry.streak = 2;
      out[id] = entry;
    }
    return out;
  });
}

export const saveFlashcardProgress = (p: FlashcardProgressMap): void => writeJSON(KEYS.flashcards, p);
