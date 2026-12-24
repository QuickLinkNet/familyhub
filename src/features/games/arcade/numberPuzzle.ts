export type Pair = readonly [number, number];
export interface NumberPuzzle {
  columns: number;
  cells: readonly number[];
  open: boolean;
  tens: boolean;
  solution?: readonly Pair[];
}

export function canMatch(puzzle: NumberPuzzle, cells: readonly number[], from: number, to: number) {
  const first = cells[from];
  const next = cells[to];
  if (from === to || !first || !next || (first !== next && (!puzzle.tens || first + next !== 10))) return false;
  return puzzle.open || hasPath(cells, puzzle.columns, from, to);
}

function hasPath(cells: readonly number[], columns: number, from: number, to: number) {
  const start = Math.min(from, to);
  const end = Math.max(from, to);
  const step = Math.floor(start / columns) === Math.floor(end / columns) ? 1 : start % columns === end % columns ? columns : 0;
  if (!step) return false;
  for (let cursor = start + step; cursor < end; cursor += step) {
    if (cells[cursor]) return false;
  }
  return true;
}

export function removePair(cells: readonly number[], [first, next]: Pair) {
  return cells.map((value, index) => index === first || index === next ? 0 : value);
}

export function findNumberHint(puzzle: NumberPuzzle, board: readonly number[]): Pair | null {
  if (puzzle.solution) {
    let remaining = board;
    let firstMove: Pair | null = null;
    for (const pair of puzzle.solution) {
      if (!remaining[pair[0]] && !remaining[pair[1]]) continue;
      if (!canMatch(puzzle, remaining, ...pair)) break;
      firstMove ??= pair;
      remaining = removePair(remaining, pair);
    }
    if (!remaining.some(Boolean)) return firstMove;
  }
  const cells = [...board];
  const checked = new Set<number>();
  const currentMask = cells.reduce((mask, value, index) => value ? mask | (1 << index) : mask, 0);
  let visits = 0;
  let fallback: Pair | null = null;
  function search(mask: number): Pair | null {
    if (checked.has(mask) || ++visits > 25_000) return null;
    checked.add(mask);
    for (let first = 0; first < cells.length; first++) {
      if (!cells[first]) continue;
      for (let next = first + 1; next < cells.length; next++) {
        if (!canMatch(puzzle, cells, first, next)) continue;
        const pair = [first, next] as const;
        if (mask === currentMask) fallback ??= pair;
        const remaining = mask & ~(1 << first) & ~(1 << next);
        if (!remaining) return pair;
        const a = cells[first];
        const b = cells[next];
        cells[first] = cells[next] = 0;
        const result = search(remaining);
        cells[first] = a;
        cells[next] = b;
        if (result) return pair;
      }
    }
    return null;
  }
  return search(currentMask) ?? fallback;
}

export const numberLevelCount = 30;

export function numberLevel(index: number): NumberPuzzle {
  if (index === 0) return { columns: 3, open: true, tens: false, cells: [1, 0, 2, 1, 3, 0, 0, 2, 3] };
  if (index === 1) return { columns: 3, open: true, tens: false, cells: [2, 4, 1, 3, 1, 2, 4, 0, 3] };
  const columns = index < 7 ? 4 : 5;
  const size = columns * (index < 7 ? 3 : index < 17 ? 4 : 6);
  const count = index < 4 ? 5 : size / 2 - (index >= 17 ? 1 : 0);
  const open = index < 3;
  const tens = index >= 6;
  let seed = (index + 1) * 90481;
  const pick = (limit: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 2 ** 32 * limit);
  };
  for (let attempt = 0; attempt < 160; attempt++) {
    const cells = Array<number>(size).fill(0);
    const solution: Pair[] = [];
    for (let pairs = 0; pairs < count; pairs++) {
      const spots: Pair[] = [];
      for (let first = 0; first < size; first++) {
        if (cells[first]) continue;
        for (let next = first + 1; next < size; next++) {
          if (!cells[next] && (open || hasPath(cells, columns, first, next))) spots.push([first, next]);
        }
      }
      if (!spots.length) break;
      const [first, next] = spots[pick(spots.length)];
      const value = 1 + pick(tens ? 9 : 4 + Math.floor(index / 2));
      cells[first] = value;
      cells[next] = tens && pick(3) !== 0 ? 10 - value : value;
      solution.unshift([first, next]);
      if (pairs + 1 === count) return { columns, cells, open, tens, solution };
    }
  }
  // Every row in this deterministic fallback can be cleared left to right.
  const path = Array.from({ length: size }, (_, i) =>
    Math.floor(i / columns) * columns + (Math.floor(i / columns) % 2 ? columns - 1 - i % columns : i % columns));
  const cells = Array<number>(size).fill(0);
  const solution: Pair[] = [];
  for (let pair = 0; pair < count; pair++) {
    const value = 1 + pick(9);
    const [first, next] = [path[pair * 2], path[pair * 2 + 1]];
    cells[first] = value;
    cells[next] = tens ? 10 - value : value;
    solution.push([first, next]);
  }
  return { columns, cells, open, tens, solution };
}
