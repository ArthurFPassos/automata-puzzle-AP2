import { describe, expect, it } from 'vitest';
import type { Automaton, Level } from '@/types';
import { ALL_LEVELS, LEVEL_IDS, getLevelsByWorld } from './levels';
import { FLASHCARDS } from './flashcards';
import { WORLDS } from './worlds';
import { ACHIEVEMENTS } from './achievements';
import {
  accepts, alphabetOf, counterexample, edgeId, findNondeterminism, trace, withMarks,
} from '@/lib/automaton';
import { activityHasOwnDiagram } from '@/lib/activities';

// ─── utilidades ──────────────────────────────────────────────────────────────

const levelAutomaton = (l: Level): Automaton => ({ states: l.states, transitions: l.transitions });

function* words(alphabet: string[], maxLen: number): Generator<string[]> {
  yield [];
  let layer: string[][] = [[]];
  for (let n = 1; n <= maxLen; n++) {
    layer = layer.flatMap(w => alphabet.map(a => [...w, a]));
    yield* layer;
  }
}

/** Primeira string (até 8 símbolos) em que o autômato discorda da linguagem descrita. */
function mismatch(a: Automaton, alphabet: string[], lang: (w: string) => boolean): string | null {
  for (const w of words(alphabet, 8)) {
    if (accepts(a, w) !== lang(w.join(''))) return w.join('') || 'ε';
  }
  return null;
}

const count = (w: string, c: string) => [...w].filter(x => x === c).length;
const quoted = (text: string) => text.match(/"([^"]*)"/)?.[1] ?? null;

/** Autômato que representa a resposta certa de cada fase (quando existe um). */
function referenceAutomaton(l: Level): Automaton | null {
  const act = l.activity;
  if (act.type === 'build-automaton') return act.solution;
  if (act.type === 'fill-diagram') return withMarks(levelAutomaton(l), act.correctInitial, act.correctAccept);
  return l.states.length > 0 ? levelAutomaton(l) : null;
}

/** Linguagens descritas nos textos das fases (enunciado, história ou dica). */
const LANGUAGES: Record<number, { alphabet: string[]; lang: (w: string) => boolean }> = {
  8:  { alphabet: ['a', 'b'], lang: w => w.endsWith('a') },
  12: { alphabet: ['a', 'b'], lang: w => count(w, 'a') % 2 === 1 },
  14: { alphabet: ['a', 'b'], lang: w => w.endsWith('a') },
  15: { alphabet: ['a', 'b'], lang: w => w.endsWith('a') },
  18: { alphabet: ['a', 'b'], lang: w => count(w, 'a') % 3 === 0 },
  19: { alphabet: ['a', 'b'], lang: w => w.endsWith('ab') },
  20: { alphabet: ['a', 'b'], lang: w => /^(aa|b)*$/.test(w) },
  21: { alphabet: ['a', 'b'], lang: w => w.endsWith('b') },
  22: { alphabet: ['a', 'b'], lang: w => /^a+$/.test(w) },
  23: { alphabet: ['0', '1'], lang: w => w.endsWith('1') },
  24: { alphabet: ['a', 'b'], lang: w => w.includes('a') },
  25: { alphabet: ['a', 'b'], lang: w => w.endsWith('ab') },
  26: { alphabet: ['0', '1'], lang: w => count(w, '0') % 2 === 0 },
  28: { alphabet: ['a', 'b'], lang: w => w.startsWith('a') },
  29: { alphabet: ['0', '1'], lang: w => w.endsWith('0') },
  30: { alphabet: ['a', 'b'], lang: w => w.includes('ab') },
};

// ─── estrutura geral ─────────────────────────────────────────────────────────

describe('estrutura das fases', () => {
  it('tem ids sequenciais e 10 fases por mundo', () => {
    expect(LEVEL_IDS).toEqual(ALL_LEVELS.map((_, i) => i + 1));
    for (const w of WORLDS) expect(getLevelsByWorld(w.id)).toHaveLength(10);
    expect(ALL_LEVELS.every(l => WORLDS.some(w => w.id === l.world))).toBe(true);
  });

  it.each(ALL_LEVELS)('fase $id: textos para o aluno presentes e sem notas de design', l => {
    for (const text of [l.name, l.concept, l.story, l.summary, l.hint, l.pedagogy]) expect(text.trim()).not.toBe('');
    expect(l.summary).not.toBe(l.pedagogy);
    expect(l.summary).not.toMatch(/^O aluno|dragdrop|mark-states|add-transitions|full-build/i);
    expect(l.concept).not.toMatch(/dragdrop|add-transitions|mark-states|full-build/i);
  });

  it.each(ALL_LEVELS)('fase $id: autômatos bem formados e determinísticos', l => {
    const act = l.activity;
    const automata = [levelAutomaton(l)];
    if (act.type === 'build-automaton') automata.push(act.starter, act.solution);
    for (const a of automata) {
      const ids = a.states.map(s => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const t of a.transitions) {
        expect(ids).toContain(t.from);
        expect(ids).toContain(t.to);
      }
      expect(findNondeterminism(a)).toBeNull();
      expect(a.states.filter(s => s.isInitial).length).toBeLessThanOrEqual(1);
    }
  });
});

// ─── por tipo de atividade ───────────────────────────────────────────────────

describe('quizzes', () => {
  const quizzes = ALL_LEVELS.filter(l => l.activity.type === 'quiz');

  it.each(quizzes)('fase $id: a resposta está entre as opções, uma única vez', l => {
    if (l.activity.type !== 'quiz') return;
    const { options, answer } = l.activity;
    expect(new Set(options).size).toBe(options.length);
    expect(options.filter(o => o.trim().toLowerCase() === answer.trim().toLowerCase())).toHaveLength(1);
    if (l.activity.showTable) expect(l.states.length).toBeGreaterThan(0);
  });

  it.each(quizzes)('fase $id: afirmações sobre strings conferem com o autômato', l => {
    if (l.activity.type !== 'quiz' || l.states.length === 0) return;
    const a = levelAutomaton(l);
    const { options, answer } = l.activity;

    // opções que são só uma string ("bba"): apenas a resposta é aceita
    if (options.every(o => /^"[^"]*"$/.test(o))) {
      expect(options.filter(o => accepts(a, quoted(o)!))).toEqual([answer]);
      return;
    }
    // opções do tipo '"aabb" é aceita: …': a afirmação só é verdadeira na resposta
    for (const o of options) {
      const m = o.match(/"([^"]*)" é (aceita|rejeitada)/);
      if (!m) continue;
      const claimTrue = accepts(a, m[1]) === (m[2] === 'aceita');
      expect({ option: o, claimTrue }).toEqual({ option: o, claimTrue: o === answer });
    }
  });
});

describe('identificar e selecionar', () => {
  it.each(ALL_LEVELS.filter(l => l.activity.type === 'identify'))('fase $id: ids corretos existem', l => {
    if (l.activity.type !== 'identify') return;
    const ids = new Set([...l.states.map(s => s.id), ...l.transitions.map(t => edgeId(t))]);
    for (const id of l.activity.correctIds) expect(ids.has(id)).toBe(true);
  });

  it.each(ALL_LEVELS.filter(l => l.activity.type === 'select-elements'))('fase $id: o caminho é o trace real da string', l => {
    if (l.activity.type !== 'select-elements') return;
    const w = quoted(l.activity.instruction);
    expect(w).not.toBeNull();
    expect(trace(levelAutomaton(l), w!).path).toEqual(l.activity.path);
  });
});

describe('completar rótulos (arrastar e soltar)', () => {
  it.each(ALL_LEVELS.filter(l => l.activity.type === 'dragdrop'))('fase $id: lacunas consistentes e sem vazamento', l => {
    if (l.activity.type !== 'dragdrop') return;
    // a tela da fase não desenha uma segunda cópia (com os rótulos à mostra)
    expect(activityHasOwnDiagram(l.activity)).toBe(true);
    const pairs = l.activity.blanks.map(b => edgeId(b));
    expect(new Set(pairs).size).toBe(pairs.length);
    for (const b of l.activity.blanks) {
      const same = l.transitions.filter(t => t.from === b.from && t.to === b.to);
      expect(same).toHaveLength(1); // a seta existe e não divide o par com outra transição
      expect(same[0].label).toBe(b.correctLabel);
    }
    const pool = [...l.activity.labelPool];
    for (const b of l.activity.blanks) {
      const i = pool.indexOf(b.correctLabel);
      expect(i).toBeGreaterThanOrEqual(0);
      pool.splice(i, 1);
    }
  });
});

describe('completar diagrama', () => {
  it.each(ALL_LEVELS.filter(l => l.activity.type === 'fill-diagram'))('fase $id: diagrama sem marcas e resposta válida', l => {
    if (l.activity.type !== 'fill-diagram') return;
    expect(l.states.some(s => s.isInitial || s.isAccept)).toBe(false);
    const ids = l.states.map(s => s.id);
    expect(ids).toContain(l.activity.correctInitial);
    for (const id of l.activity.correctAccept) expect(ids).toContain(id);
  });

  it('fase 8: a marcação equivalente (inicial q2) também é aceita', () => {
    const l = ALL_LEVELS.find(x => x.id === 8)!;
    const ref = referenceAutomaton(l)!;
    const alt = withMarks(levelAutomaton(l), 'q2', ['q1']);
    expect(counterexample(alt, ref, alphabetOf(ref))).toBeNull();
  });
});

describe('construção', () => {
  const builds = ALL_LEVELS.filter(l => l.activity.type === 'build-automaton');

  it.each(builds)('fase $id: dados de construção consistentes', l => {
    const act = l.activity;
    if (act.type !== 'build-automaton') return;
    expect(l.states).toHaveLength(0); // fonte única: activity.starter
    const pool = act.labelPool ?? alphabetOf(act.starter);
    const solutionLabels = alphabetOf(act.solution);

    if (act.stage === 'mark-states') {
      expect(act.starter.states.some(s => s.isInitial || s.isAccept)).toBe(false);
      expect(act.solution.states.map(s => s.id)).toEqual(act.starter.states.map(s => s.id));
      expect(act.solution.transitions).toEqual(act.starter.transitions);
    } else {
      for (const s of solutionLabels) expect(pool).toContain(s);
      expect(act.solution.transitions.length).toBeLessThanOrEqual(act.maxTransitions ?? Infinity);
    }
    if (act.stage === 'add-transitions') {
      const marks = (a: Automaton) => a.states.map(s => `${s.id}:${s.isInitial}:${s.isAccept}`);
      expect(marks(act.solution)).toEqual(marks(act.starter));
    }
    if (act.stage === 'full-build') {
      expect(act.solution.states.length).toBeLessThanOrEqual(act.availableStates ?? 4);
    }
    for (const w of act.testAccept ?? []) expect(accepts(act.solution, w)).toBe(true);
    for (const w of act.testReject ?? []) expect(accepts(act.solution, w)).toBe(false);
  });
});

// ─── linguagens descritas nos textos ──────────────────────────────────────────

describe('a linguagem descrita bate com o autômato', () => {
  it.each(Object.keys(LANGUAGES).map(Number))('fase %i', id => {
    const l = ALL_LEVELS.find(x => x.id === id)!;
    const { alphabet, lang } = LANGUAGES[id];
    expect(mismatch(referenceAutomaton(l)!, alphabet, lang)).toBeNull();
  });
});

// ─── regressões dos erros encontrados na análise ─────────────────────────────

describe('regressões corrigidas', () => {
  const byId = (id: number) => ALL_LEVELS.find(l => l.id === id)!;

  it('fase 6 repete os três passos (ler, seguir, atualizar)', () => {
    const act = byId(6).activity;
    expect(act.type === 'order' && act.items.some(i => i.includes('três passos'))).toBe(true);
  });
  it('fase 17 mostra a tabela de transição', () => {
    const act = byId(17).activity;
    expect(act.type === 'quiz' && act.showTable).toBe(true);
  });
  it('fase 19 não repete a fase 13 e revisita estados', () => {
    const act = byId(19).activity;
    expect(act.type === 'select-elements' && new Set(act.path).size < act.path.length).toBe(true);
  });
  it('textos das fases 20, 22, 23, 26 e 28 corrigidos', () => {
    expect(byId(20).activity.type === 'quiz' && /PAR/.test((byId(20).activity as { question: string }).question)).toBe(false);
    expect(byId(22).story).not.toMatch(/DOIS aceitadores/i);
    expect(byId(23).story).not.toMatch(/\bq0\b/);
    const l26 = byId(26).activity;
    expect(l26.type === 'build-automaton' && l26.labelPool?.includes('1')).toBe(true);
    const l28 = byId(28).activity;
    expect(l28.type === 'build-automaton' && /Posicione/i.test(l28.instruction)).toBe(false);
  });
  it('o desafio final exige mais estados que a fase anterior', () => {
    const states = (id: number) => {
      const act = byId(id).activity;
      return act.type === 'build-automaton' ? act.solution.states.filter(s => !s.isError).length : 0;
    };
    expect(states(30)).toBeGreaterThan(states(29));
  });
});

// ─── flashcards e conquistas ─────────────────────────────────────────────────

describe('flashcards', () => {
  it('ids únicos e mundos válidos', () => {
    const ids = FLASHCARDS.map(f => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(FLASHCARDS.every(f => WORLDS.some(w => w.id === f.world))).toBe(true);
  });
  it('conceitos corrigidos (aceitação, erro, complemento, AFD)', () => {
    const get = (id: string) => FLASHCARDS.find(f => f.id === id)!;
    expect(get('fc-04').definition).not.toMatch(/autômato termina/);
    expect(get('fc-05').definition).toMatch(/não há caminho para a aceitação/);
    expect(get('fc-29').definition).toMatch(/complete o AFD com um estado de erro/);
    expect(get('fc-12').definition).toMatch(/no máximo um destino/);
    expect(get('fc-19').definition).toMatch(/no máximo uma transição/);
  });
  it('temas que nenhuma fase cobra estão marcados como aprofundamento', () => {
    expect(FLASHCARDS.filter(f => f.extra).map(f => f.id)).toEqual(['fc-24', 'fc-25', 'fc-27', 'fc-28', 'fc-29']);
  });
});

describe('conquistas', () => {
  it('textos citam as fases certas', () => {
    const desc = (id: string) => ACHIEVEMENTS.find(a => a.id === id)!.desc;
    expect(desc('builder1')).toContain('fase 21');
    expect(desc('builder2')).toContain('fase 28');
    expect(desc('final')).toContain('fase 30');
    expect(desc('all')).toContain(String(ALL_LEVELS.length));
  });
});
