/** Regeln von „Verliebte Zahlen“: Nachbarn auflösen, die zusammen die Zielzahl ergeben (Spec 32). */

export const loveTargets = [5, 6, 7, 8, 9, 10] as const;
export type LoveTarget = (typeof loveTargets)[number];
/** Spalten und Reihen des vollen Feldes. */
export const loveSizes = { small: 6, medium: 8, large: 10 } as const;
export type LoveSize = keyof typeof loveSizes;
export const loveSizeNames = Object.keys(loveSizes) as LoveSize[];
export const mostHearts = 3;

export type Couple = readonly [number, number];
/** Kacheln je Spalte, von links nach rechts und von unten nach oben. */
export type Columns = readonly (readonly number[])[];
type Random = () => number;

export interface LoveGame {
  target: LoveTarget;
  size: LoveSize;
  round: number;
  /** Zahl je Kachel. Eine Kachel behält ihre Nummer, darum sieht man sie rutschen. */
  values: readonly number[];
  columns: Columns;
  tips: number;
  mixes: number;
}

const pick = (limit: number, random: Random) => Math.min(limit - 1, Math.floor(random() * limit));

/** Alle Kacheln, die nebeneinander oder übereinander liegen. */
function neighbours(columns: Columns): Couple[] {
  return columns.flatMap((column, x) => column.flatMap((tile, y) => {
    const above = column[y + 1];
    const beside = columns[x + 1]?.[y];
    return [above, beside].filter(other => other !== undefined).map(other => [tile, other] as const);
  }));
}

/** Nimmt zwei Kacheln heraus. Darüber rutscht alles nach, eine leere Spalte schließt sich. */
const takeOut = (columns: Columns, couple: Couple): Columns =>
  columns.map(column => column.filter(tile => !couple.includes(tile))).filter(column => column.length);

/**
 * Verteilt Paare so auf die Plätze, dass alles aufgeht: Es wird ein ganzer Durchlauf gelost, jeder Zug bekommt ein Paar.
 * Weil leere Spalten sich schließen, berühren sich bis zum Schluss immer zwei Kacheln.
 */
function placeCouples(columns: Columns, couples: readonly Couple[], random: Random): Map<number, number> {
  const placed = new Map<number, number>();
  let rest = columns;
  for (const [first, second] of couples) {
    const near = neighbours(rest);
    const [a, b] = near[pick(near.length, random)];
    const turned = random() < .5;
    placed.set(a, turned ? second : first).set(b, turned ? first : second);
    rest = takeOut(rest, [a, b]);
  }
  return placed;
}

export function startLove(target: LoveTarget, size: LoveSize, random: Random, round = 1): LoveGame {
  const side = loveSizes[size];
  const columns = Array.from({ length: side }, (_, x) => Array.from({ length: side }, (_, y) => x * side + y));
  const couples = Array.from({ length: side * side / 2 }, () => {
    const value = 1 + pick(target - 1, random);
    return [value, target - value] as const;
  });
  const placed = placeCouples(columns, couples, random);
  return { target, size, round, values: columns.flat().map(tile => placed.get(tile)!), columns, tips: 0, mixes: 0 };
}

export const nextLove = ({ target, size, round }: LoveGame, random: Random) => startLove(target, size, random, round + 1);

export type Miss = 'sum' | 'apart';

/** Warum zwei Kacheln kein Paar sind, oder `null`, wenn sie eins sind. */
export function missOf({ target, values, columns }: LoveGame, a: number, b: number): Miss | null {
  if (a === b || values[a] + values[b] !== target) return 'sum';
  return neighbours(columns).some(couple => couple.includes(a) && couple.includes(b)) ? null : 'apart';
}

export const findCouple = ({ target, values, columns }: LoveGame): Couple | null =>
  neighbours(columns).find(([a, b]) => values[a] + values[b] === target) ?? null;

export const playCouple = (game: LoveGame, a: number, b: number): LoveGame | null =>
  missOf(game, a, b) ? null : { ...game, columns: takeOut(game.columns, [a, b]) };

/** Legt die übrigen Kacheln neu. Jeder Zug nahm ein ganzes Paar, also hat jede noch ihren Partner. */
export function mixLove(game: LoveGame, random: Random): LoveGame {
  const { columns, values } = game;
  const waiting = columns.flat().map(tile => ({ tile, order: random() })).sort((a, b) => a.order - b.order).map(({ tile }) => tile);
  const couples: Couple[] = [];
  const open = waiting.map(tile => values[tile]);
  while (open.length) {
    const value = open.pop()!;
    open.splice(open.indexOf(game.target - value), 1);
    couples.push([value, game.target - value]);
  }
  const wanted = placeCouples(columns, couples, random);
  const take = (value: number) => waiting.splice(waiting.findIndex(tile => values[tile] === value), 1)[0];
  return { ...game, columns: columns.map(column => column.map(place => take(wanted.get(place)!))), mixes: game.mixes + 1 };
}

export const couplesLeft = ({ columns }: LoveGame) => columns.flat().length / 2;
export const isLoveDone = ({ columns }: LoveGame) => !columns.length;
export const isStuck = (game: LoveGame) => !isLoveDone(game) && !findCouple(game);
/** Drei Herzen ohne Hilfe, zwei mit einer, sonst eins. */
export const heartsOf = ({ tips, mixes }: LoveGame) => Math.max(1, mostHearts - tips - mixes);
/** Alle Paare einer Zielzahl, die kleinere Zahl zuerst. */
export const couplesOf = (target: number): Couple[] => Array.from({ length: Math.floor(target / 2) }, (_, index) => [index + 1, target - index - 1]);

const words: Record<LoveTarget, string> = { 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' };
/** Unter diesem Namen stehen Herzen und angefangenes Feld. Der Server erlaubt für Rekorde nur Kleinbuchstaben. */
export const loveKey = (target: LoveTarget, size: LoveSize) => `love${words[target]}${size}`;

export interface LoveSave {
  target: LoveTarget;
  size: LoveSize;
  /** Meiste Herzen je Zielzahl und Größe. Sie liegen bei den Rekorden, die auf jedem Gerät nur wachsen. */
  hearts: Readonly<Record<string, number>>;
  games: Readonly<Record<string, LoveGame>>;
}

const isCount = (value: unknown, highest = Number.MAX_SAFE_INTEGER): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= highest;

function readGame(stored: unknown, target: LoveTarget, size: LoveSize): LoveGame | null {
  if (typeof stored !== 'object' || stored === null) return null;
  const { round, values, columns, tips, mixes } = stored as Partial<LoveGame>;
  const side = loveSizes[size];
  if (!isCount(round) || !round || !isCount(tips) || !isCount(mixes)) return null;
  if (!Array.isArray(values) || values.length !== side * side || !values.every(value => isCount(value, target - 1) && value > 0)) return null;
  if (!Array.isArray(columns) || columns.length > side || !columns.every(column => Array.isArray(column) && column.length > 0 && column.length <= side)) return null;
  const tiles: unknown[] = columns.flat();
  if (new Set(tiles).size !== tiles.length || !tiles.every(tile => isCount(tile, values.length - 1))) return null;
  // Ohne Partner ginge das Feld nie auf.
  const amount = (value: number) => tiles.filter(tile => values[tile as number] === value).length;
  if (!couplesOf(target).every(([a, b]) => a === b ? amount(a) % 2 === 0 : amount(a) === amount(b))) return null;
  return { target, size, round, values, columns, tips, mixes };
}

/** Prüft den gemerkten Teil von Zahlenfunken. Unbrauchbares fällt weg, der Rest bleibt. */
export function readLoveSave(stored: unknown): LoveSave {
  const { love, best } = (typeof stored === 'object' && stored !== null ? stored : {}) as { love?: Partial<Record<keyof LoveSave, unknown>> | null; best?: Record<string, unknown> | null };
  const hearts: Record<string, number> = {};
  const games: Record<string, LoveGame> = {};
  for (const target of loveTargets) for (const size of loveSizeNames) {
    const key = loveKey(target, size);
    const won = best?.[key];
    if (isCount(won, mostHearts) && won) hearts[key] = won;
    const game = readGame((love?.games as Record<string, unknown> | null | undefined)?.[key], target, size);
    if (game) games[key] = game;
  }
  return {
    target: loveTargets.find(target => target === love?.target) ?? 6,
    size: loveSizeNames.find(size => size === love?.size) ?? 'small',
    hearts, games
  };
}

/** Legt einen Spielstand ab. Ist das Feld leer, zählen die Herzen, wenn es mehr sind als bisher. */
export function keepLove(save: LoveSave, game: LoveGame): LoveSave {
  const key = loveKey(game.target, game.size);
  const hearts = isLoveDone(game) ? { ...save.hearts, [key]: Math.max(save.hearts[key] ?? 0, heartsOf(game)) } : save.hearts;
  return { ...save, hearts, games: { ...save.games, [key]: game } };
}
