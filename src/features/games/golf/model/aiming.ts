import type { Boost } from './boost.ts';
import type { Spot } from './course.ts';
import type { Flight, Spin } from './flight.ts';
import type { ItemId } from './items.ts';
import type { Stroke } from './stroke.ts';

export interface Risk { good: number; perfect: number; speed: number }
export type Grade = 'perfect' | 'good' | 'off';
/** So weit schwingt der Zeiger nach beiden Seiten (Grad). */
export const SWEEP = 56;

/** Wie weit der Zeiger neben der goldenen Mitte stand: 0 sitzt genau, ±1 ist ganz daneben. */
export function missOf({ perfect }: Risk, needle: number): number {
  const off = Math.abs(needle);
  return off <= perfect ? 0 : ((off - perfect) / (SWEEP - 1)) * Math.sign(needle);
}
export function gradeOf({ good, perfect }: Risk, miss: number): Grade {
  return miss === 0 ? 'perfect' : Math.abs(miss) <= (good - perfect) / (SWEEP - 1) ? 'good' : 'off';
}

/** So weit (Meter) schieben Wind oder Gefälle einen Ball, den die Vorschau ohne beides zeigt. Nach rechts und nach vorn zählt es positiv. */
export interface Drift { side: number; along: number }
export const driftOf = (x: number, z: number, aim: number): Drift => ({ side: x * Math.cos(aim) + z * Math.sin(aim), along: x * Math.sin(aim) - z * Math.cos(aim) });

/** Was Finger, Maus und Tasten einstellen dürfen. Abschlag, Annäherung und Putt sehen für die Bedienung gleich aus. */
export interface Aiming {
  readonly mode: 'shot' | 'putt';
  readonly from: Spot;
  readonly shot: { aim: number; power: number };
  /** Blickrichtung der Kamera: meistens die Schlagrichtung, bei einer Power-Kurve näher am Ziel. */
  readonly gaze: number;
  readonly spin: Spin;
  /** Mit Zielhilfe liegt der Ball am Ende genau so. Ohne sie zeigt die Vorschau den Schlag bei Windstille und auf ebenem Grün. */
  readonly flight: Flight;
  readonly helped: boolean;
  readonly target: Spot;
  readonly risk: Risk;
  readonly label: { name: string; reach: string };
  readonly power: { min: number; max: number };
  readonly boost: Boost;
  readonly item: ItemId | '';
  /** Ladung im Balken, der Turbo-Saft schon mitgezählt. */
  readonly charge: number;
  changed: () => void;
  /** Zielhilfe an oder aus. Das Ziel bleibt, wo es ist. */
  help: (on: boolean) => void;
  /** Was die Vorschau verschweigt. Mit Zielhilfe verschweigt sie nichts. */
  drift: () => Drift | null;
  /** Ein Vorschlag stellt alles auf einmal ein. Finger und Tasten trennen Richtung und Stärke. */
  aimAt: (x: number, z: number) => void;
  /** Stärke: Kraft und Schläger. Die Richtung zum Ziel bleibt stehen. */
  setPower: (power: number) => void;
  nextClub: () => void;
  /** Kraft aus dem Profi-Schwung: daran wird nichts mehr zurechtgerückt. */
  pull: (power: number) => void;
  /** Richtung, im Bogenmaß nach rechts. */
  turn: (by: number) => void;
  setSpin: (top: number, side: number) => void;
  /** Geht dieser Spezialschlag hier, und reicht die Ladung? */
  allows: (boost: Boost) => boolean;
  /** Noch einmal wählen schaltet ab. */
  setBoost: (boost: Boost) => void;
  setItem: (item: ItemId | '') => void;
  /** Der eingestellte Schlag in Zahlen. `miss` von −1 bis 1: wie weit der Zeiger neben der Mitte stand. */
  stroke: (miss: number, at: number) => Stroke;
  /** Einen Schlag aus Zahlen übernehmen: so spielt jedes Gerät die Schläge der anderen nach. */
  take: (stroke: Stroke) => void;
  hit: (stroke: Stroke) => Flight;
}
