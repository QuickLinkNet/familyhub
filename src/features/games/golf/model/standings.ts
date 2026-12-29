import type { HoleId } from './hole.ts';
import { holeOf } from './holes/index.ts';
import { LIMIT } from './legs.ts';
import type { Leg, Mode } from './legs.ts';
import { meters, nameOf, starsNear, starsOf } from './round.ts';
import type { Lie } from './stroke.ts';

/** Was von einem Abschnitt zählt. */
export type Result = Pick<Lie, 'strokes' | 'holed' | 'far'>;
export interface Standing { seat: number; place: number; total: number; /** War der Ball wenigstens einmal im Loch? */ holed: boolean }
export const resultOf = ({ strokes, holed, far }: Lie): Result => ({ strokes, holed, far });

/** Weniger ist besser. Wer nicht ins Loch kam, zählt einen Schlag mehr als erlaubt. */
export const worthOf = (mode: Mode, { strokes, holed, far }: Result) => (mode === 'near' ? Math.round(far * 100) / 100 : holed ? strokes : LIMIT + 1);

/** Rangliste über alle gespielten Abschnitte. `card` ist nach Abschnitt und Platz sortiert. Gleichstand teilt sich den Platz. */
export function standings(mode: Mode, card: Result[][]): Standing[] {
  const rows = (card[0] ?? []).map((_, seat) => ({ seat, total: card.reduce((sum, leg) => sum + worthOf(mode, leg[seat]), 0), holed: card.some((leg) => leg[seat].holed) }));
  return rows.map((r) => ({ ...r, place: 1 + rows.filter((o) => o.total < r.total - 1e-6).length })).sort((a, b) => a.place - b.place);
}

export const strokesText = (strokes: number) => `${strokes} ${strokes === 1 ? 'Schlag' : 'Schläge'}`;
export const totalText = (mode: Mode, total: number) => (mode === 'near' ? meters(total) : strokesText(total));

/** „3 Schläge, 1 unter Par“ oder „zusammen 12 m“ */
export function scoreText(mode: Mode, holes: HoleId[], results: Result[]): string {
  const total = results.reduce((sum, r) => sum + worthOf(mode, r), 0);
  if (mode === 'near') return results.length > 1 ? `zusammen ${meters(total)}` : `${meters(total)} bis zur Fahne`;
  if (results.length === 1 && !results[0].holed) return `${strokesText(results[0].strokes)}. Beim nächsten Mal klappt es`;
  const diff = total - results.reduce((sum, _, i) => sum + holeOf(holes[i]).par, 0);
  return `${strokesText(total)}, ${diff === 0 ? 'genau Par' : `${Math.abs(diff)} ${diff < 0 ? 'unter' : 'über'} Par`}`;
}

/** Kurz für eine Zeile: „3 Schläge“, „aufgehoben“, „4,2 m“ */
export const resultText = (mode: Mode, result: Result) => (mode === 'stroke' && !result.holed ? 'aufgehoben' : totalText(mode, worthOf(mode, result)));
/** Name eines Abschnitts: die Bahn, oder bei drei Plätzen auf derselben Bahn der wievielte Ball. */
export const legName = (legs: Leg[], leg: number) => (legs.length > 1 && legs.every(({ hole }) => hole === legs[0].hole) ? `Ball ${leg + 1}` : `Bahn ${holeOf(legs[leg].hole).number}, ${holeOf(legs[leg].hole).name}`);
export const starsFor = (mode: Mode, hole: HoleId, { strokes, holed, far }: Result) => (mode === 'near' ? starsNear(far) : starsOf(strokes, holeOf(hole).par, holed));
/** Große Überschrift über einem einzelnen Ergebnis. */
export const resultTitle = (mode: Mode, hole: HoleId, { strokes, holed, far }: Result) => (mode === 'near' ? (holed ? 'Drin!' : meters(far)) : nameOf(strokes, holeOf(hole).par, holed));

/** „Miriam gewinnt!“, „Gleichstand: Miriam & Paul“. `names` stehen in Sitzreihenfolge, `mine` ist der eigene Platz. */
export function winnerTitle(mode: Mode, table: Standing[], names: string[], mine: number): string {
  const first = table.filter((s) => s.place === 1).map((s) => s.seat);
  if (mode === 'stroke' && table.every((s) => !s.holed)) return 'Stark durchgehalten!';
  if (first.length > 1) return `Gleichstand: ${first.map((seat) => names[seat]).join(' & ')}`;
  return first[0] === mine ? 'Du gewinnst!' : `${names[first[0]]} gewinnt!`;
}
