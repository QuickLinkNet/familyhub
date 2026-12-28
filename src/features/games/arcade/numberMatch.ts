/** Regeln von Zahlenfunken: das klassische Zettelspiel mit gleichen Zahlen und Zehnerpaaren (Spec 28). */

export type NumberSize = 'small' | 'medium' | 'large';
export type Pair = readonly [number, number];
type Random = () => number;

/** Größe des Feldes am Rundenanfang. Mit Zahlen bis 5 gibt es nur gleiche Paare, das können schon die Kleinen. */
export const numberSizes: Record<NumberSize, { columns: number; rows: number; highest: number }> = {
  small: { columns: 5, rows: 4, highest: 5 },
  medium: { columns: 7, rows: 4, highest: 9 },
  large: { columns: 9, rows: 4, highest: 9 }
};

export const addsPerRound = 5;
export const tipsPerRound = 5;
export const numberPoints = { near: 1, far: 4, row: 10, board: 150 };
/** Ab so vielen Zahlen wartet das Plus, sonst wächst das Feld bei schnellem Tippen ins Endlose. */
const crowded = 90;

export interface NumberGame {
  size: NumberSize;
  round: number;
  /** Zahlen in Lesereihenfolge. Durchgestrichene sind negativ. */
  cells: readonly number[];
  /** Punkte je Person. Allein zählt nur der erste Platz. */
  points: Pair;
  turn: 0 | 1;
  adds: number;
  tips: number;
}

/** `wrap`: vom Ende einer Reihe zum Anfang der nächsten. `gap`: durchgestrichene Zahlen dazwischen. */
export interface NumberLink { from: number; to: number; wrap: boolean; gap: number }

export const fits = (first: number, second: number) => first === second || first + second === 10;

function look(cells: readonly number[], from: number, step: number, count: number): NumberLink | null {
  for (let steps = 1; steps <= count; steps++) {
    const to = from + step * steps;
    if (to >= cells.length) return null;
    if (cells[to] > 0) return { from, to, wrap: false, gap: steps - 1 };
  }
  return null;
}

/** Alle Nachbarn einer Zahl nach rechts und unten, über Durchgestrichenes hinweg. */
function linksOf(cells: readonly number[], columns: number, from: number): NumberLink[] {
  const column = from % columns;
  const right = columns - 1 - column;
  const next = look(cells, from, 1, cells.length);
  return [
    next && { ...next, wrap: next.to - from > right },
    look(cells, from, columns, cells.length),
    look(cells, from, columns + 1, right),
    look(cells, from, columns - 1, column)
  ].filter(link => link !== null);
}

function allLinks(cells: readonly number[], columns: number) {
  return cells.flatMap((value, from) => value > 0 ? linksOf(cells, columns, from) : []);
}

/** Die Verbindung zwischen zwei passenden Zahlen, oder nichts, wenn der Zug nicht erlaubt ist. */
export function findLink(cells: readonly number[], columns: number, a: number, b: number): NumberLink | null {
  const from = Math.min(a, b);
  const to = Math.max(a, b);
  if (from === to || !(cells[from] > 0) || !(cells[to] > 0) || !fits(cells[from], cells[to])) return null;
  const links = linksOf(cells, columns, from).filter(link => link.to === to);
  return links.sort((first, second) => first.gap - second.gap)[0] ?? null;
}

export function findPair(cells: readonly number[], columns: number): NumberLink | null {
  for (let from = 0; from < cells.length; from++) {
    if (cells[from] <= 0) continue;
    const link = linksOf(cells, columns, from).find(({ to }) => fits(cells[from], cells[to]));
    if (link) return link;
  }
  return null;
}

/** Streicht ein Paar durch und nimmt leere Reihen heraus, alles darunter rückt auf. */
export function crossOut(cells: readonly number[], columns: number, [a, b]: Pair) {
  const crossed = cells.map((value, cell) => cell === a || cell === b ? -value : value);
  const kept: number[] = [];
  const removedRows: number[] = [];
  for (let row = 0; row * columns < crossed.length; row++) {
    const line = crossed.slice(row * columns, (row + 1) * columns);
    if (line.some(value => value > 0)) kept.push(...line);
    else removedRows.push(row);
  }
  return { cells: kept, removedRows };
}

/** Baut ein Feld, das ohne Plus aufgeht: Erst wird ein ganzer Durchlauf gelost, dann kommen die Zahlen dazu. */
export function makeBoard(size: NumberSize, random: Random) {
  const { columns, rows, highest } = numberSizes[size];
  const pick = (limit: number) => Math.min(limit - 1, Math.floor(random() * limit));
  const values = Array<number>(columns * rows).fill(0);
  const solution: Pair[] = [];
  let places: readonly number[] = values.map((_, cell) => cell + 1);
  while (places.length) {
    const links = allLinks(places, columns);
    const { from, to } = links[pick(links.length)];
    const value = 1 + pick(highest);
    values[places[from] - 1] = value;
    values[places[to] - 1] = highest === 9 && pick(2) ? 10 - value : value;
    solution.push([from, to]);
    places = crossOut(places, columns, [from, to]).cells;
  }
  return { cells: values, solution };
}

export function startGame(size: NumberSize, random: Random): NumberGame {
  return { size, round: 1, cells: makeBoard(size, random).cells, points: [0, 0], turn: 0, adds: addsPerRound, tips: tipsPerRound };
}

/** Nächste Runde: neues Feld, volle Hilfen, die Punkte bleiben. */
export function nextRound(game: NumberGame, random: Random): NumberGame {
  return { ...startGame(game.size, random), round: game.round + 1, points: game.points, turn: game.turn };
}

export function playPair(game: NumberGame, a: number, b: number, team = false) {
  const { columns } = numberSizes[game.size];
  const link = findLink(game.cells, columns, a, b);
  if (!link) return null;
  const { cells, removedRows } = crossOut(game.cells, columns, [a, b]);
  const gain = (link.gap ? numberPoints.far : numberPoints.near)
    + removedRows.length * numberPoints.row + (cells.length ? 0 : numberPoints.board);
  const seat = team ? game.turn : 0;
  const points: Pair = seat ? [game.points[0], game.points[1] + gain] : [game.points[0] + gain, game.points[1]];
  return { game: { ...game, cells, points, turn: (team ? 1 - game.turn : 0) as 0 | 1 }, link, removedRows, gain };
}

export const totalPoints = ({ points }: NumberGame) => points[0] + points[1];
export const isCleared = ({ cells }: NumberGame) => !cells.length;

export function canAdd({ cells, adds, size }: NumberGame) {
  const left = cells.filter(value => value > 0).length;
  return adds > 0 && left > 0 && (left <= crowded || !findPair(cells, numberSizes[size].columns));
}

/** Das Plus schreibt alle übrigen Zahlen noch einmal unten an. */
export function addNumbers(game: NumberGame): NumberGame {
  if (!canAdd(game)) return game;
  return { ...game, cells: [...game.cells, ...game.cells.filter(value => value > 0)], adds: game.adds - 1 };
}

export const isLost = (game: NumberGame) => !isCleared(game) && !game.adds && !findPair(game.cells, numberSizes[game.size].columns);

export interface NumberSave {
  /** Zuletzt gewähltes Feld. Leer beim allerersten Öffnen. */
  size: NumberSize | null;
  team: boolean;
  best: Record<NumberSize, number>;
  games: Partial<Record<NumberSize, NumberGame>>;
}

export const sizeNames = Object.keys(numberSizes) as NumberSize[];
const isSize = (value: unknown): value is NumberSize => sizeNames.includes(value as NumberSize);
const isCount = (value: unknown, highest = Number.MAX_SAFE_INTEGER): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= highest;

function readGame(stored: unknown, size: NumberSize): NumberGame | null {
  if (typeof stored !== 'object' || stored === null) return null;
  const { round, cells, points, turn, adds, tips } = stored as Partial<NumberGame>;
  const { highest } = numberSizes[size];
  if (!isCount(round) || !round || !isCount(adds, addsPerRound) || !isCount(tips, tipsPerRound) || (turn !== 0 && turn !== 1)) return null;
  if (!Array.isArray(points) || points.length !== 2 || !points.every(value => isCount(value))) return null;
  if (!Array.isArray(cells) || !cells.every(value => value !== 0 && Number.isInteger(value) && Math.abs(value) <= highest)) return null;
  return { size, round, cells, points: [points[0], points[1]], turn, adds, tips };
}

/** Liest den Spielstand vom Gerät. Unbrauchbare Teile fallen weg, der Rest bleibt. */
export function readNumberSave(text: string | null): NumberSave {
  const save: NumberSave = { size: null, team: false, best: { small: 0, medium: 0, large: 0 }, games: {} };
  let stored: unknown;
  try { stored = JSON.parse(text ?? 'null'); } catch { return save; }
  if (typeof stored !== 'object' || stored === null) return save;
  const { size, team, best, games } = stored as Partial<Record<keyof NumberSave, unknown>>;
  if (isSize(size)) save.size = size;
  save.team = team === true;
  for (const name of sizeNames) {
    const record = (best as Partial<NumberSave['best']> | undefined)?.[name];
    if (isCount(record)) save.best[name] = record;
    const game = readGame((games as NumberSave['games'] | undefined)?.[name], name);
    if (game) save.games[name] = game;
  }
  return save;
}

/** Hält den Rekord fest, wenn eine Runde oder ein Spiel endet. */
export function settle(save: NumberSave, game: NumberGame): NumberSave {
  const best = Math.max(save.best[game.size], totalPoints(game));
  return { ...save, best: { ...save.best, [game.size]: best } };
}
