/**
 * Fila do Modo Treino: o primeiro item é o cartão atual.
 * Acertou → o cartão sai da fila. Errou → vai para o fim (se for o único, continua sendo o atual).
 */
export function advanceQueue<T>(queue: readonly T[], correct: boolean): T[] {
  if (queue.length === 0) return [];
  const [current, ...rest] = queue;
  return correct ? rest : [...rest, current];
}
