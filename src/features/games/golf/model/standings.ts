import { PAR } from './course.ts';
import type { Lie } from './stroke.ts';

export interface Standing { seat: number; place: number; strokes: number; holed: boolean }

/** Rangliste einer Bahn: wenige Schläge zuerst, wer nicht ins Loch kam, steht hinten. Gleichstand teilt sich den Platz. */
export function standings(lies: Lie[]): Standing[] {
  const worth = (l: Lie) => (l.holed ? l.strokes : 99);
  return lies.map((l, seat) => ({ seat, strokes: l.strokes, holed: l.holed, place: 1 + lies.filter((o) => worth(o) < worth(l)).length })).sort((a, b) => a.place - b.place);
}

export const strokesText = (strokes: number) => `${strokes} ${strokes === 1 ? 'Schlag' : 'Schläge'}`;

/** „3 Schläge, 1 unter Par“ */
export function scoreText({ strokes, holed }: Pick<Lie, 'strokes' | 'holed'>): string {
  if (!holed) return `${strokesText(strokes)}. Beim nächsten Mal klappt es`;
  const diff = strokes - PAR;
  return `${strokesText(strokes)}, ${diff === 0 ? 'genau Par' : `${Math.abs(diff)} ${diff < 0 ? 'unter' : 'über'} Par`}`;
}

/** „Miriam gewinnt!“, „Gleichstand: Miriam & Paul“. `names` stehen in Sitzreihenfolge, `mine` ist der eigene Platz. */
export function winnerTitle(table: Standing[], names: string[], mine: number): string {
  const first = table.filter((s) => s.place === 1 && s.holed).map((s) => s.seat);
  if (first.length === 0) return 'Stark durchgehalten!';
  if (first.length > 1) return `Gleichstand: ${first.map((seat) => names[seat]).join(' & ')}`;
  return first[0] === mine ? 'Du gewinnst!' : `${names[first[0]]} gewinnt!`;
}
