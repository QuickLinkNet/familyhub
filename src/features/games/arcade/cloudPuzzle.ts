export const cloudColumns = 7;
export const cloudRows = 10;
export const cloudLevelCount = 18;
type Point = readonly [number, number];
const shapes: readonly (readonly Point[])[] = [
  [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [1, 0]],
  [[0, 0], [0, 1], [1, 1]],
  [[0, 0]],
  [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]]
];

export interface CloudPiece { shape: number; x: number; y: number; turn: number }
export interface CloudState {
  board: readonly number[];
  piece: CloudPiece;
  turn: number;
  bridges: number;
  goal: number;
  next: number;
  level: number;
  status: 'playing' | 'won' | 'lost';
}
export type CloudAction = 'left' | 'right' | 'rotate' | 'drop' | 'tick';

export function pieceShape(shape: number, turn = 0): readonly Point[] {
  let points = shapes[shape];
  for (let rotation = 0; rotation < turn; rotation++) {
    const bottom = Math.max(...points.map(([, y]) => y));
    points = points.map(([x, y]) => [bottom - y, x]);
  }
  return points;
}

export function cloudCells(piece: CloudPiece): readonly Point[] {
  return pieceShape(piece.shape, piece.turn).map(([x, y]) => [x + piece.x, y + piece.y]);
}

function fits(board: readonly number[], piece: CloudPiece) {
  return cloudCells(piece).every(([x, y]) => x >= 0 && x < cloudColumns && y >= 0 && y < cloudRows && !board[y * cloudColumns + x]);
}

function supply(level: number, turn: number) {
  const scaffold = 1 + Math.floor(level / 9);
  if (turn < scaffold) return level % 2;
  const mix = [0, 2, 1, 3, 0, 1, 2, 3, 1, 0, 2, 1, 3, 0, 2, 3, 4, 5];
  const shape = mix[(turn + level * 3) % mix.length];
  return shape >= 4 && level < 9 ? shape - 2 : shape;
}

function spawn(shape: number): CloudPiece {
  const width = Math.max(...shapes[shape].map(([x]) => x)) + 1;
  return { shape, x: Math.floor((cloudColumns - width) / 2), y: 0, turn: 0 };
}

export function cloudLevel(level: number): CloudState {
  const goal = 1 + Math.floor(level / 4);
  const board = Array<number>(cloudColumns * cloudRows).fill(0);
  const width = supply(level, 0) === 0 ? 3 : 2;
  const gap = level === 0 ? 2 : (level * 3) % (cloudColumns - width + 1);
  for (let offset = 0; offset < 1 + Math.floor(level / 9); offset++) {
    const row = cloudRows - 1 - offset;
    for (let x = 0; x < cloudColumns; x++) {
      if (x < gap || x >= gap + width) board[row * cloudColumns + x] = 7;
    }
  }
  return { board, piece: spawn(supply(level, 0)), turn: 0, bridges: 0, goal, level, next: supply(level, 1), status: 'playing' };
}

export function landing(state: CloudState) {
  let piece = state.piece;
  while (fits(state.board, { ...piece, y: piece.y + 1 })) piece = { ...piece, y: piece.y + 1 };
  return piece;
}

export function cloudStep(state: CloudState, action: CloudAction): CloudState {
  if (state.status !== 'playing') return state;
  const { board, piece } = state;
  if (action === 'left' || action === 'right') {
    const shifted = { ...piece, x: piece.x + (action === 'left' ? -1 : 1) };
    return fits(board, shifted) ? { ...state, piece: shifted } : state;
  }
  if (action === 'rotate') {
    for (const kick of [0, -1, 1, -2, 2]) {
      const rotated = { ...piece, x: piece.x + kick, turn: (piece.turn + 1) % 4 };
      if (fits(board, rotated)) return { ...state, piece: rotated };
    }
    return state;
  }
  const moved = { ...piece, y: piece.y + 1 };
  if (action === 'tick' && fits(board, moved)) return { ...state, piece: moved };
  const lodged = [...board];
  for (const [x, y] of cloudCells(action === 'drop' ? landing(state) : piece)) lodged[y * cloudColumns + x] = piece.shape + 1;
  const surviving: number[][] = [];
  let bridges = state.bridges;
  for (let from = 0; from < lodged.length; from += cloudColumns) {
    const row = lodged.slice(from, from + cloudColumns);
    if (row.every(Boolean)) bridges++;
    else surviving.push(row);
  }
  if (bridges >= state.goal) return { ...state, board: lodged, bridges, status: 'won' };
  const nextBoard = [...Array<number>((cloudRows - surviving.length) * cloudColumns).fill(0), ...surviving.flat()];
  const nextPiece = spawn(state.next);
  const turn = state.turn + 1;
  return {
    ...state, board: nextBoard, piece: nextPiece, bridges, turn, next: supply(state.level, turn + 1),
    status: fits(nextBoard, nextPiece) ? 'playing' : 'lost'
  };
}
