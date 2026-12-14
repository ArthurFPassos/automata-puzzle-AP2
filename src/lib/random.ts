/** Embaralhamento de Fisher–Yates (não altera o array original). */
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Embaralha garantindo, quando possível, uma ordem diferente da original. */
export function shuffleChanged<T>(arr: readonly T[]): T[] {
  if (arr.length < 2 || new Set(arr).size < 2) return [...arr];
  let a = shuffle(arr);
  while (a.every((x, i) => x === arr[i])) a = shuffle(arr);
  return a;
}

/** Número pseudoaleatório estável em [0, 1) a partir de uma semente inteira. */
export function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}
