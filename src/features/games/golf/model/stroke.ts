import type { Boost } from './boost.ts';
import { START } from './boost.ts';
import type { Spot } from './course.ts';
import type { Flight, Point } from './flight.ts';
import type { ItemId } from './items.ts';

/** Ein Schlag in Zahlen. Mehr braucht ein anderes Gerät nicht, um denselben Flug zu zeigen. */
export interface Stroke {
  aim: number; power: number; club: number; top: number; side: number; miss: number;
  boost: Boost;
  item: ItemId | '';
  /** Uhrzeit des Spielfelds beim Treffen: danach richten sich Windmühle und Ballons. */
  at: number;
}
/** Wie es um einen Ball steht. Der Server merkt sich das je Spieler. */
export interface Lie {
  x: number; z: number; strokes: number; over: boolean; holed: boolean; careful: boolean;
  /** Turbo-Ladung von 0 bis 12. */
  charge: number;
  /** Abstand zur Fahne in Metern, höchstens `OUT`. So viel kosten auch Wasser und Wald. */
  far: number;
}
/** Weiter als so zählt bei „Wer kommt am nächsten ran?“ niemand. */
export const OUT = 40;
export const startLie = ({ x, z }: Spot, charge = START): Lie => ({ x, z, strokes: 0, over: false, holed: false, careful: false, charge, far: OUT });

/**
 * Rechnet ein anderes Gerät auf der letzten Nachkommastelle anders, endet die Bahn trotzdem genau dort,
 * wo der Ball wirklich liegt. Strafschläge bleiben unberührt: dort liegt der Ball ohnehin woanders.
 */
export function settle(flight: Flight, before: Lie, after: Lie): Flight {
  const { path, rest, land } = flight, dx = after.x - rest.x, dz = after.z - rest.z;
  const penalty = after.strokes - before.strokes !== 1 || rest.ground === 'water' || (after.over && !after.holed && after.far >= OUT);
  if (penalty || (Math.hypot(dx, dz) < 0.02 && !!flight.holed === after.holed)) return flight;
  const long = Math.max(1, path.length - 1 - land);
  const bent = path.map(([x, y, z], i): Point => { const k = Math.max(0, i - land) / long; return [x + dx * k, y, z + dz * k]; });
  return { ...flight, path: bent, rest: { ...rest, x: after.x, z: after.z }, holed: after.holed };
}
