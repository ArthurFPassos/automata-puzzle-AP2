import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadFlashcardProgress, loadLevelProgress, mergeLevelResult, saveLevelProgress, scoreToStars } from './progress';

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, String(value)); }
  removeItem(key: string) { this.data.delete(key); }
  clear() { this.data.clear(); }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', new MemoryStorage());
});

describe('mergeLevelResult', () => {
  it('registra "sem dica" mesmo quando a pontuação não melhora', () => {
    const first = mergeLevelResult({}, 1, { completed: true, score: 80, stars: 2, noHint: false });
    const second = mergeLevelResult(first, 1, { completed: true, score: 70, stars: 2, noHint: true });
    expect(second[1]).toEqual({ completed: true, score: 80, stars: 2, noHint: true });
  });
  it('guarda a melhor pontuação e devolve o mesmo objeto se nada muda', () => {
    const p = mergeLevelResult({}, 1, { completed: true, score: 100, stars: 3, noHint: true });
    expect(mergeLevelResult(p, 1, { completed: true, score: 40, stars: 1, noHint: false })).toBe(p);
  });
});

describe('armazenamento', () => {
  it('migra a chave antiga e descarta fases inexistentes', () => {
    localStorage.setItem('automata-v2-progress', JSON.stringify({
      1: { completed: true, stars: 3, score: 100, noHint: true },
      99: { completed: true, stars: 3, score: 100, noHint: true },
    }));
    const p = loadLevelProgress([1, 2, 3]);
    expect(Object.keys(p)).toEqual(['1']);
    expect(localStorage.getItem('automata-v2-progress')).toBeNull();
    expect(loadLevelProgress([1, 2, 3])).toEqual(p); // agora lido da chave nova
  });
  it('salva e lê de volta', () => {
    saveLevelProgress({ 2: { completed: true, stars: 2, score: 70, noHint: false } });
    expect(loadLevelProgress([1, 2])[2].score).toBe(70);
  });
  it('flashcards antigos dominados ganham sequência 2', () => {
    localStorage.setItem('automata-flashcard-progress', JSON.stringify({
      'fc-01': { mastered: true, timesSeen: 3, timesCorrect: 3 },
    }));
    expect(loadFlashcardProgress(['fc-01'])['fc-01'].streak).toBe(2);
  });
  it('ignora dados corrompidos', () => {
    localStorage.setItem('automata-puzzle:v3:levels', '{isto não é JSON');
    expect(loadLevelProgress([1])).toEqual({});
  });
});

describe('estrelas', () => {
  it('3 estrelas só sem erros e sem dica', () => {
    expect(scoreToStars(100)).toBe(3);
    expect(scoreToStars(80)).toBe(2); // usou dica
    expect(scoreToStars(70)).toBe(2); // 1 erro
    expect(scoreToStars(40)).toBe(1);
  });
});
