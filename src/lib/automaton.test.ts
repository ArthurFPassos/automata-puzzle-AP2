import { describe, expect, it } from 'vitest';
import type { Automaton } from '@/types';
import {
  accepts, counterexample, edgeId, findNondeterminism, formatWord, groupEdges, tokenize, trace, withMarks,
} from './automaton';
import { advanceQueue } from './trainingQueue';

const st = (id: string, isInitial = false, isAccept = false) => ({ id, label: id, x: 0, y: 0, isInitial, isAccept });

// termina com "a"
const endsWithA: Automaton = {
  states: [st('q0', true), st('q1', false, true)],
  transitions: [
    { from: 'q0', to: 'q1', label: 'a' },
    { from: 'q0', to: 'q0', label: 'b' },
    { from: 'q1', to: 'q1', label: 'a' },
    { from: 'q1', to: 'q0', label: 'b' },
  ],
};

describe('tokenize / formatWord', () => {
  it('separa caracteres ou palavras', () => {
    expect(tokenize('abba')).toEqual(['a', 'b', 'b', 'a']);
    expect(tokenize('')).toEqual([]);
    expect(tokenize('moeda empurrar')).toEqual(['moeda', 'empurrar']);
    expect(tokenize('moeda,empurrar')).toEqual(['moeda', 'empurrar']);
  });
  it('mostra a string vazia como ε', () => {
    expect(formatWord([])).toBe('ε');
    expect(formatWord(['a', 'b'])).toBe('ab');
    expect(formatWord(['moeda', 'empurrar'])).toBe('moeda empurrar');
  });
});

describe('trace / accepts', () => {
  it('segue o caminho e decide pela aceitação no fim', () => {
    expect(trace(endsWithA, 'bba')).toEqual({ path: ['q0', 'q0', 'q0', 'q1'], accepted: true, stuck: false });
    expect(accepts(endsWithA, 'ab')).toBe(false);
    expect(accepts(endsWithA, '')).toBe(false);
  });
  it('rejeita quando falta transição (estado de erro implícito)', () => {
    const partial: Automaton = { states: endsWithA.states, transitions: [{ from: 'q0', to: 'q1', label: 'a' }] };
    expect(trace(partial, 'ab')).toEqual({ path: ['q0', 'q1'], accepted: false, stuck: true });
  });
  it('sem estado inicial nada é aceito', () => {
    expect(accepts(withMarks(endsWithA, null, ['q1']), 'a')).toBe(false);
  });
});

describe('counterexample (equivalência de linguagem)', () => {
  it('é null para autômatos equivalentes, mesmo com estados diferentes', () => {
    const bigger: Automaton = {
      states: [st('p0', true), st('p1', false, true), st('p2')],
      transitions: [
        { from: 'p0', to: 'p1', label: 'a' },
        { from: 'p0', to: 'p2', label: 'b' },
        { from: 'p1', to: 'p1', label: 'a' },
        { from: 'p1', to: 'p2', label: 'b' },
        { from: 'p2', to: 'p1', label: 'a' },
        { from: 'p2', to: 'p2', label: 'b' },
      ],
    };
    expect(counterexample(bigger, endsWithA, ['a', 'b'])).toBeNull();
  });
  it('devolve a menor string em que discordam', () => {
    const partial: Automaton = {
      states: endsWithA.states,
      transitions: endsWithA.transitions.filter(t => !(t.from === 'q1' && t.label === 'b')),
    };
    expect(counterexample(partial, endsWithA, ['a', 'b'])).toEqual(['a', 'b', 'a']);
  });
});

describe('arestas e determinismo', () => {
  it('agrupa transições do mesmo par num rótulo só', () => {
    const edges = groupEdges([
      { from: 'q3', to: 'q3', label: '0' },
      { from: 'q3', to: 'q3', label: '1' },
      { from: 'q0', to: 'q3', label: '0' },
    ]);
    expect(edges).toEqual([
      { id: edgeId({ from: 'q3', to: 'q3' }), from: 'q3', to: 'q3', labels: ['0', '1'] },
      { id: edgeId({ from: 'q0', to: 'q3' }), from: 'q0', to: 'q3', labels: ['0'] },
    ]);
  });
  it('encontra escolhas não determinísticas', () => {
    expect(findNondeterminism(endsWithA)).toBeNull();
    const nd: Automaton = { ...endsWithA, transitions: [...endsWithA.transitions, { from: 'q0', to: 'q0', label: 'a' }] };
    expect(findNondeterminism(nd)).toEqual({ from: 'q0', label: 'a', targets: ['q1', 'q0'] });
  });
});

describe('fila do Modo Treino', () => {
  it('errar o único cartão restante mantém o cartão na tela (não esvazia a fila)', () => {
    expect(advanceQueue(['x'], false)).toEqual(['x']);
  });
  it('acertar remove; errar manda para o fim', () => {
    expect(advanceQueue(['a', 'b', 'c'], true)).toEqual(['b', 'c']);
    expect(advanceQueue(['a', 'b', 'c'], false)).toEqual(['b', 'c', 'a']);
    expect(advanceQueue(['a'], true)).toEqual([]);
  });
});
