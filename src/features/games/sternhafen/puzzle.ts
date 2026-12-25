export type Axis = 'H' | 'V';
export type Exit = 'E' | 'S' | 'W' | 'N';
export interface Piece { axis: Axis; lane: number; length: number }
export interface Puzzle {
  size: number;
  exit: Exit;
  walls: readonly number[];
  pieces: readonly Piece[];
  start: readonly number[];
}
export interface Move { piece: number; to: number }

/** Header = size, exit, rocket lane, rocket start. H/V tokens = lane, start, length. X = row, column. */
export function parsePuzzle(recipe: string): Puzzle {
  const [header, ...tokens] = recipe.split(' ');
  const [size, exit, lane, start] = header;
  const gridSize = Number(size);
  const gate = exit as Exit;
  const pieces: Piece[] = [{ axis: gate === 'E' || gate === 'W' ? 'H' : 'V', lane: Number(lane), length: 2 }];
  const positions = [Number(start)];
  const walls: number[] = [];
  for (const [kind, line, position, length] of tokens) {
    if (kind === 'X') walls.push(Number(line) * gridSize + Number(position));
    else {
      pieces.push({ axis: kind as Axis, lane: Number(line), length: Number(length) });
      positions.push(Number(position));
    }
  }
  return { size: gridSize, exit: gate, walls, pieces, start: positions };
}

export function pieceCell(size: number, piece: Piece, position: number): number {
  return piece.axis === 'H' ? piece.lane * size + position : position * size + piece.lane;
}

function occupancy(puzzle: Puzzle, positions: readonly number[]) {
  const board = new Uint8Array(puzzle.size * puzzle.size);
  for (const wall of puzzle.walls) board[wall] = 1;
  for (const [index, piece] of puzzle.pieces.entries()) {
    for (let offset = 0; offset < piece.length; offset++) {
      board[pieceCell(puzzle.size, piece, positions[index] + offset)] = 1;
    }
  }
  return board;
}

function rangeOnBoard(puzzle: Puzzle, board: Uint8Array, piece: Piece, position: number) {
  let minimum = position;
  let maximum = position;
  while (minimum > 0 && !board[pieceCell(puzzle.size, piece, minimum - 1)]) minimum--;
  while (maximum + piece.length < puzzle.size && !board[pieceCell(puzzle.size, piece, maximum + piece.length)]) maximum++;
  return { minimum, maximum };
}

export function slideRange(puzzle: Puzzle, positions: readonly number[], index: number) {
  return rangeOnBoard(puzzle, occupancy(puzzle, positions), puzzle.pieces[index], positions[index]);
}

export function applySlide(puzzle: Puzzle, positions: readonly number[], move: Move): readonly number[] {
  if (!Number.isInteger(move.to) || !puzzle.pieces[move.piece] || positions[move.piece] === move.to) return positions;
  const { minimum, maximum } = slideRange(puzzle, positions, move.piece);
  if (move.to < minimum || move.to > maximum) return positions;
  return positions.map((position, index) => index === move.piece ? move.to : position);
}

export function hasLaunched(puzzle: Puzzle, positions: readonly number[]) {
  return positions[0] === (puzzle.exit === 'E' || puzzle.exit === 'S' ? puzzle.size - puzzle.pieces[0].length : 0);
}

export function validPositions(puzzle: Puzzle, candidate: unknown): candidate is readonly number[] {
  if (!Array.isArray(candidate) || candidate.length !== puzzle.pieces.length) return false;
  const used = new Set(puzzle.walls);
  for (const [index, piece] of puzzle.pieces.entries()) {
    const position: unknown = candidate[index];
    if (typeof position !== 'number' || !Number.isInteger(position) || position < 0 || position + piece.length > puzzle.size) return false;
    for (let offset = 0; offset < piece.length; offset++) {
      const cell = pieceCell(puzzle.size, piece, position + offset);
      if (used.has(cell)) return false;
      used.add(cell);
    }
  }
  return true;
}

/** Breadth-first search. A slide of any length counts as one drag. */
export function solvePuzzle(puzzle: Puzzle, initial: readonly number[], budget = 100_000): Move[] | null {
  if (hasLaunched(puzzle, initial)) return [];
  const weights = puzzle.pieces.map((_, index) => 8 ** index);
  const start = initial.reduce((code, position, index) => code + position * weights[index], 0);
  interface Visit { code: number; parent: number; move: Move }
  const visits: Visit[] = [{ code: start, parent: -1, move: { piece: 0, to: initial[0] } }];
  const seen = new Set([start]);
  const destination = puzzle.exit === 'E' || puzzle.exit === 'S' ? puzzle.size - puzzle.pieces[0].length : 0;
  for (let index = 0; index < visits.length && index < budget; index++) {
    const positions = weights.map(weight => Math.floor(visits[index].code / weight) % 8);
    const board = occupancy(puzzle, positions);
    for (const [piece, definition] of puzzle.pieces.entries()) {
      const position = positions[piece];
      const { minimum, maximum } = rangeOnBoard(puzzle, board, definition, position);
      for (let to = minimum; to <= maximum; to++) {
        if (to === position) continue;
        const code = visits[index].code + (to - position) * weights[piece];
        if (seen.has(code)) continue;
        const move = { piece, to };
        if (piece === 0 && to === destination) {
          const path = [move];
          for (let parent = index; visits[parent].parent !== -1; parent = visits[parent].parent) path.push(visits[parent].move);
          return path.reverse();
        }
        seen.add(code);
        visits.push({ code, parent: index, move });
      }
    }
  }
  return null;
}
