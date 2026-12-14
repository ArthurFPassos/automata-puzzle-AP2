import type { Automaton, AutomatonTransition } from '@/types';

/**
 * Motor de autômatos usado pelas atividades e pelos testes.
 *
 * Convenção do jogo: AFD parcial. Para cada (estado, símbolo) existe no máximo
 * uma transição; quando não existe nenhuma, o autômato cai num estado de erro
 * implícito e a cadeia é rejeitada.
 */

/** Identificador de uma aresta desenhada (todas as transições de um par origem→destino). */
export type EdgeId = `T:${string}`;

export const edgeId = (t: { from: string; to: string }): EdgeId => `T:${t.from}→${t.to}`;

export interface Edge {
  id: EdgeId;
  from: string;
  to: string;
  labels: string[];
}

/** Junta transições do mesmo par origem→destino numa única aresta ("a, b"). */
export function groupEdges(transitions: AutomatonTransition[]): Edge[] {
  const edges = new Map<EdgeId, Edge>();
  for (const t of transitions) {
    const id = edgeId(t);
    const edge = edges.get(id);
    if (edge) {
      if (!edge.labels.includes(t.label)) edge.labels.push(t.label);
    } else {
      edges.set(id, { id, from: t.from, to: t.to, labels: [t.label] });
    }
  }
  return [...edges.values()];
}

/**
 * Separa uma entrada em símbolos: "abba" → a, b, b, a.
 * Com espaço ou vírgula, cada parte é um símbolo: "moeda empurrar" → moeda, empurrar.
 */
export function tokenize(input: string): string[] {
  const text = input.trim();
  if (text === '') return [];
  if (/[\s,]/.test(text)) return text.split(/[\s,]+/).filter(Boolean);
  return [...text];
}

/** Mostra uma cadeia de símbolos; a cadeia vazia aparece como ε. */
export function formatWord(tokens: string[]): string {
  if (tokens.length === 0) return 'ε';
  return tokens.every(t => [...t].length === 1) ? tokens.join('') : tokens.join(' ');
}

export function initialStateOf(a: Automaton): string | null {
  return a.states.find(s => s.isInitial)?.id ?? null;
}

export function isAcceptState(a: Automaton, id: string | null): boolean {
  return id !== null && !!a.states.find(s => s.id === id)?.isAccept;
}

/** Próximo estado; `null` quando não há transição (estado de erro implícito). */
export function step(a: Automaton, state: string | null, symbol: string): string | null {
  if (state === null) return null;
  return a.transitions.find(t => t.from === state && t.label === symbol)?.to ?? null;
}

export interface Trace {
  /** Estados visitados, começando pelo inicial. */
  path: string[];
  accepted: boolean;
  /** true quando faltou transição para algum símbolo. */
  stuck: boolean;
}

export function trace(a: Automaton, input: string | string[]): Trace {
  const tokens = typeof input === 'string' ? tokenize(input) : input;
  const start = initialStateOf(a);
  if (start === null) return { path: [], accepted: false, stuck: true };
  const path = [start];
  let current: string | null = start;
  for (const symbol of tokens) {
    current = step(a, current, symbol);
    if (current === null) return { path, accepted: false, stuck: true };
    path.push(current);
  }
  return { path, accepted: isAcceptState(a, current), stuck: false };
}

export const accepts = (a: Automaton, input: string | string[]): boolean => trace(a, input).accepted;

export function alphabetOf(a: Automaton): string[] {
  return [...new Set(a.transitions.map(t => t.label))].sort();
}

/** Primeira escolha não determinística encontrada (mesmo símbolo, destinos diferentes). */
export function findNondeterminism(
  a: Automaton,
): { from: string; label: string; targets: string[] } | null {
  const seen = new Map<string, Set<string>>();
  for (const t of a.transitions) {
    const key = `${t.from}\u0000${t.label}`;
    const targets = seen.get(key) ?? new Set<string>();
    targets.add(t.to);
    seen.set(key, targets);
    if (targets.size > 1) return { from: t.from, label: t.label, targets: [...targets] };
  }
  return null;
}

/**
 * Menor cadeia em que `a` e `b` discordam (um aceita e o outro rejeita),
 * ou `null` se os dois reconhecem a mesma linguagem sobre `alphabet`.
 * Busca em largura no autômato produto, com o estado de erro implícito (null).
 */
export function counterexample(a: Automaton, b: Automaton, alphabet: string[]): string[] | null {
  type Pair = [string | null, string | null];
  const start: Pair = [initialStateOf(a), initialStateOf(b)];
  const key = ([x, y]: Pair) => `${x ?? '∅'}\u0000${y ?? '∅'}`;
  const seen = new Set([key(start)]);
  const queue: { pair: Pair; word: string[] }[] = [{ pair: start, word: [] }];
  while (queue.length > 0) {
    const { pair, word } = queue.shift()!;
    if (isAcceptState(a, pair[0]) !== isAcceptState(b, pair[1])) return word;
    for (const symbol of alphabet) {
      const next: Pair = [step(a, pair[0], symbol), step(b, pair[1], symbol)];
      const k = key(next);
      if (!seen.has(k)) {
        seen.add(k);
        queue.push({ pair: next, word: [...word, symbol] });
      }
    }
  }
  return null;
}

/** Cópia do autômato com outro estado inicial e outros estados de aceitação. */
export function withMarks(a: Automaton, initial: string | null, accept: string[]): Automaton {
  return {
    states: a.states.map(s => ({ ...s, isInitial: s.id === initial, isAccept: accept.includes(s.id) })),
    transitions: a.transitions,
  };
}
