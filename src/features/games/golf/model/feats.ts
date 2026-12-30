import type { Ground, Spot } from './course.ts';
import type { Flight } from './flight.ts';

/** Kunststücke: was ein Schlag Besonderes geschafft hat. Namen und Münzen stehen auch in api/services/GolfFeats.php. */
export type FeatId = 'ace' | 'back' | 'chip' | 'monster' | 'bank' | 'sand' | 'close' | 'putt';
export const FEATS: Record<FeatId, { name: string; coins: number }> = {
  ace: { name: 'Volltreffer', coins: 50 },
  back: { name: 'Zurück ins Loch', coins: 40 },
  chip: { name: 'Direkt eingelocht', coins: 30 },
  monster: { name: 'Riesenputt', coins: 25 },
  bank: { name: 'Über Bande', coins: 15 },
  sand: { name: 'Sandkünstler', coins: 15 },
  close: { name: 'Haarscharf', coins: 10 },
  putt: { name: 'Langer Putt', coins: 10 },
};
export type Feats = Partial<Record<FeatId, number>>;

/** Meter: lange und sehr lange Putts, von wo ein Schlag haarscharf sein kann, und wie dicht er dann liegen muss. */
const LONG = 9, HUGE = 14, OUTSIDE = 40, CLOSE = 1, SAVED = 4;

export interface Tried {
  flight: Flight;
  putting: boolean;
  /** Der wievielte Schlag dieses Abschnitts das war. */
  strokes: number;
  from: Spot; pin: Spot;
  lie: Ground;
}
/** Das größte Kunststück dieses Schlags. Jedes Gerät erkennt es selbst, weil es denselben Flug sieht. */
export function featOf({ flight, putting, strokes, from, pin, lie }: Tried): FeatId | null {
  const away = (x: number, z: number) => Math.hypot(x - pin.x, z - pin.z), far = away(from.x, from.z), { holed, rest } = flight, left = away(rest.x, rest.z);
  if (putting) return !holed ? null : far >= HUGE ? 'monster' : far >= LONG ? 'putt' : null;
  if (holed) return strokes === 1 ? 'ace' : cameBack(flight, from, pin) ? 'back' : 'chip';
  if (rest.ground !== 'green') return null;
  if (flight.hit || flight.tree) return 'bank';
  if (lie === 'bunker' && left < SAVED) return 'sand';
  return far > OUTSIDE && left < CLOSE ? 'close' : null;
}
/** Lag der Ball schon hinter dem Loch und rollte dann zurück? */
function cameBack({ path, land }: Flight, from: Spot, pin: Spot): boolean {
  const far = Math.hypot(pin.x - from.x, pin.z - from.z), [ux, uz] = [(pin.x - from.x) / far, (pin.z - from.z) / far];
  return path.slice(land).some(([x, , z]) => (x - pin.x) * ux + (z - pin.z) * uz > 0.6);
}
export const countFeat = (feats: Feats, id: FeatId | null): Feats => (id ? { ...feats, [id]: (feats[id] ?? 0) + 1 } : feats);
