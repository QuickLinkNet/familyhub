import type { Grade } from '../model/aiming.ts';
import { countFeat } from '../model/feats.ts';
import type { FeatId, Feats } from '../model/feats.ts';
import type { Flight } from '../model/flight.ts';
import type { Stroke } from '../model/stroke.ts';
import { bonusOf } from './streaks.ts';

/** Was dem Spieler an diesem Gerät in einem Abschnitt gelungen ist. Daraus werden Aufgaben, Erfolge und Münzen. */
export interface Tally {
  perfect: number; boosts: number;
  /** Weitester Schlag in Metern */
  long: number;
  /** Längster versenkter Putt */
  putt: number;
  /** Vom Hindernis abgeprallt */
  knocks: number;
  /** Trocken übers Wasser gerutscht */
  ice: number;
  /** Längste Serie perfekter Treffer, und was sie an Münzen brachte */
  combo: number; bonus: number;
  /** Eigene Schläge, und 1, wenn alle davon ohne Zielhilfe waren */
  shots: number; bare: number;
  feats: Feats;
}
/** Was über einen Schlag zu zählen ist. `run`: der wievielte perfekte Treffer hintereinander das war. */
export interface Counted { stroke: Stroke; flight: Flight; grade: Grade; putting: boolean; run: number; bare: boolean; feat: FeatId | null }
export const emptyTally = (): Tally => ({ perfect: 0, boosts: 0, long: 0, putt: 0, knocks: 0, ice: 0, combo: 0, bonus: 0, shots: 0, bare: 0, feats: {} });

export function count(t: Tally, { stroke: { boost }, flight: f, grade, putting, run, bare, feat }: Counted): Tally {
  return {
    perfect: t.perfect + (grade === 'perfect' ? 1 : 0),
    boosts: t.boosts + (boost ? 1 : 0),
    long: putting ? t.long : Math.max(t.long, Math.round(f.carry)),
    putt: putting && f.holed ? Math.max(t.putt, Math.round(f.carry)) : t.putt,
    knocks: t.knocks + (f.hit ? 1 : 0),
    ice: t.ice + (f.rest.ground !== 'water' && f.bounces.some(({ ground }) => ground === 'ice') ? 1 : 0),
    combo: Math.max(t.combo, run), bonus: t.bonus + bonusOf(run),
    shots: t.shots + 1, bare: bare && t.bare === Math.min(1, t.shots) ? 1 : 0,
    feats: countFeat(t.feats, feat),
  };
}
