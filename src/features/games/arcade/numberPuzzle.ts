export type Pair = readonly [number, number];
export interface NumberMove { kind: 'pair' | 'slide'; from: number; to: number }
export interface NumberPuzzle {
  columns: number;
  cells: readonly number[];
  open: boolean;
  tens: boolean;
  slides: number;
  lanterns: readonly number[];
  solution: readonly NumberMove[];
}
export interface NumberBoard {
  cells: readonly number[];
  slides: number;
  lit: number;
}

function stepBetween(columns: number, start: number, end: number) {
  if (Math.floor(start / columns) === Math.floor(end / columns)) return 1;
  return start % columns === end % columns ? columns : 0;
}

function hasPath(cells: readonly number[], columns: number, from: number, to: number) {
  const start = Math.min(from, to);
  const end = Math.max(from, to);
  const step = stepBetween(columns, start, end);
  if (!step) return false;
  for (let cursor = start + step; cursor < end; cursor += step) {
    if (cells[cursor]) return false;
  }
  return true;
}

export function canMatch(puzzle: Pick<NumberPuzzle, 'columns' | 'open' | 'tens'>, cells: readonly number[], from: number, to: number) {
  const first = cells[from];
  const next = cells[to];
  if (from === to || !first || !next || (first !== next && (!puzzle.tens || first + next !== 10))) return false;
  return puzzle.open || hasPath(cells, puzzle.columns, from, to);
}

export function canSlide(puzzle: Pick<NumberPuzzle, 'columns'>, board: NumberBoard, from: number, to: number) {
  if (!board.slides || !board.cells[from] || board.cells[to] !== 0) return false;
  const distance = Math.abs(to - from);
  return distance === stepBetween(puzzle.columns, Math.min(from, to), Math.max(from, to));
}

export function numberStart(puzzle: NumberPuzzle): NumberBoard {
  return { cells: puzzle.cells, slides: puzzle.slides, lit: 0 };
}

export function lanternIsLit(board: NumberBoard, cell: number) {
  return Boolean(board.lit & (1 << cell));
}

export function numberWon(puzzle: NumberPuzzle, board: NumberBoard) {
  return !board.cells.some(Boolean) && puzzle.lanterns.every(cell => lanternIsLit(board, cell));
}

function removePair(cells: readonly number[], [first, next]: Pair) {
  return cells.map((value, index) => index === first || index === next ? 0 : value);
}

function pairMove([from, to]: Pair): NumberMove {
  return { kind: 'pair', from, to };
}

export function numberStep(puzzle: NumberPuzzle, board: NumberBoard, { kind, from, to }: NumberMove): NumberBoard {
  if (kind === 'slide') {
    if (!canSlide(puzzle, board, from, to)) return board;
    const cells = [...board.cells];
    cells[to] = cells[from];
    cells[from] = 0;
    return { ...board, cells, slides: board.slides - 1 };
  }
  if (!canMatch(puzzle, board.cells, from, to)) return board;
  const start = Math.min(from, to);
  const end = Math.max(from, to);
  const step = stepBetween(puzzle.columns, start, end);
  let lit = board.lit;
  for (const cell of puzzle.lanterns) {
    if (step && cell > start && cell < end && (cell - start) % step === 0) lit |= 1 << cell;
  }
  return { ...board, cells: removePair(board.cells, [from, to]), lit };
}

function neighbors(columns: number, cell: number) {
  const adjacent = [cell - columns, cell + columns];
  if (cell % columns > 0) adjacent.push(cell - 1);
  if (cell % columns < columns - 1) adjacent.push(cell + 1);
  return adjacent;
}

function readPlan(puzzle: NumberPuzzle, board: NumberBoard) {
  let cursor = numberStart(puzzle);
  for (const move of puzzle.solution) {
    if (cursor.lit === board.lit && cursor.slides === board.slides && cursor.cells.every((value, cell) => value === board.cells[cell])) return move;
    cursor = numberStep(puzzle, cursor, move);
  }
  return null;
}

export function findNumberHint(puzzle: NumberPuzzle, board: NumberBoard): NumberMove | null {
  const planned = readPlan(puzzle, board);
  if (planned) return planned;
  const checked = new Set<string>();
  const nearby = board.cells.map((_, cell) => neighbors(puzzle.columns, cell));
  let visits = 0;
  function search(current: NumberBoard): NumberMove | null {
    if (++visits > 12_000) return null;
    const key = `${current.slides}/${current.lit}/${current.cells.join('')}`;
    if (checked.has(key)) return null;
    checked.add(key);
    for (let first = 0; first < current.cells.length; first++) {
      if (!current.cells[first]) continue;
      for (let next = first + 1; next < current.cells.length; next++) {
        const move = pairMove([first, next]);
        const after = numberStep(puzzle, current, move);
        if (after !== current && (numberWon(puzzle, after) || search(after))) return move;
      }
    }
    if (!current.slides) return null;
    for (let from = 0; from < current.cells.length; from++) {
      if (!current.cells[from]) continue;
      for (const to of nearby[from]) {
        const move = { kind: 'slide', from, to } as const;
        const after = numberStep(puzzle, current, move);
        if (after !== current && search(after)) return move;
      }
    }
    return null;
  }
  return search(board);
}

export const numberLevelCount = 30;

const introductions: Record<number, NumberPuzzle> = {
  0: { columns: 3, open: true, tens: false, cells: [1, 0, 2, 1, 3, 0, 0, 2, 3], slides: 0, lanterns: [],
    solution: ([[0, 3], [2, 7], [4, 8]] as const).map(pairMove) },
  1: { columns: 3, open: true, tens: false, cells: [2, 4, 1, 3, 1, 2, 4, 0, 3], slides: 0, lanterns: [],
    solution: ([[0, 5], [1, 6], [2, 4], [3, 8]] as const).map(pairMove) },
  3: { columns: 4, open: false, tens: false, cells: [1, 0, 0, 0, 0, 1, 2, 0, 0, 0, 2, 0], slides: 1, lanterns: [],
    solution: [{ kind: 'slide', from: 0, to: 1 }, pairMove([1, 5]), pairMove([6, 10])] },
  5: { columns: 4, open: false, tens: false, cells: [2, 0, 0, 2, 1, 0, 0, 1, 3, 3, 0, 0], slides: 0, lanterns: [1],
    solution: ([[0, 3], [4, 7], [8, 9]] as const).map(pairMove) },
  6: { columns: 4, open: false, tens: true, cells: [3, 0, 0, 7, 5, 0, 0, 5, 2, 8, 0, 0], slides: 0, lanterns: [],
    solution: ([[0, 3], [4, 7], [8, 9]] as const).map(pairMove) }
};

function pathsThrough(columns: number, pairs: readonly Pair[]) {
  const through = new Set<number>();
  for (const [from, to] of pairs) {
    const step = stepBetween(columns, from, to);
    if (step) for (let cell = from + step; cell < to; cell += step) through.add(cell);
  }
  return [...through];
}

function scramble(columns: number, cells: number[], count: number, pick: (limit: number) => number) {
  const undo: NumberMove[] = [];
  let moved = -1;
  for (let i = 0; i < count; i++) {
    const options: Pair[] = [];
    for (let from = 0; from < cells.length; from++) {
      if (!cells[from] || from === moved) continue;
      for (const to of neighbors(columns, from)) if (cells[to] === 0) options.push([from, to]);
    }
    if (!options.length) break;
    const [from, to] = options[pick(options.length)];
    cells[to] = cells[from];
    cells[from] = 0;
    moved = to;
    undo.unshift({ kind: 'slide', from: to, to: from });
  }
  return undo;
}

export function numberLevel(index: number): NumberPuzzle {
  if (introductions[index]) return introductions[index];
  const columns = index < 7 ? 4 : 5;
  const size = columns * (index < 7 ? 3 : index < 17 ? 4 : 6);
  const count = index < 7 ? 5 : size / 2 - (index >= 17 ? 2 : 1);
  const open = index < 3;
  const tens = index >= 6;
  const lights = index < 6 ? 0 : index < 13 ? 1 : index < 21 ? 2 : 3;
  const slideLimit = index < 3 ? 0 : index < 11 ? 1 : index < 21 ? 2 : 3;
  let seed = (index + 1) * 90481;
  const pick = (limit: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 2 ** 32 * limit);
  };
  function create(cells: number[], pairs: Pair[], lanterns: number[]): NumberPuzzle {
    const swaps = scramble(columns, cells, slideLimit, pick);
    return {
      columns, cells, open, tens, lanterns,
      slides: swaps.length ? swaps.length + (index >= 13 ? 2 : 1) : 0,
      solution: [...swaps, ...pairs.map(pairMove)]
    };
  }
  for (let attempt = 0; attempt < 160; attempt++) {
    const cells = Array<number>(size).fill(0);
    const pairs: Pair[] = [];
    for (let added = 0; added < count; added++) {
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
      pairs.unshift([first, next]);
    }
    if (pairs.length !== count) continue;
    const candidates = pathsThrough(columns, pairs);
    if (candidates.length < lights) continue;
    const lanterns = Array.from({ length: lights }, () => candidates.splice(pick(candidates.length), 1)[0]);
    return create(cells, pairs, lanterns);
  }
  // This fallback reserves a clear first row for all lanterns, then fills neighboring slots.
  const cells = Array<number>(size).fill(0);
  const pairs: Pair[] = [[0, columns - 1]];
  const path = Array.from({ length: size - columns }, (_, i) =>
    columns + Math.floor(i / columns) * columns + (Math.floor(i / columns) % 2 ? columns - 1 - i % columns : i % columns));
  for (let i = 0; i + 1 < path.length && pairs.length < count; i += 2) pairs.push([path[i], path[i + 1]]);
  for (const [from, to] of pairs) {
    const value = 1 + pick(9);
    cells[from] = value;
    cells[to] = tens ? 10 - value : value;
  }
  return create(cells, pairs, Array.from({ length: lights }, (_, i) => i + 1));
}
