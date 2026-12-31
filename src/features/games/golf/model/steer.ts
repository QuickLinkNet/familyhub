import type { Aiming } from './aiming.ts';
import { mix, smooth } from './noise.ts';

/** So viele Pixel darf ein Finger beim Tippen verrutschen, erst danach zielt er. */
export const SLIP = 5;
/** Bogenmaß je Pixel: beim Nachbessern und beim Herumdrehen. */
const FINE = 0.0007, WIDE = 0.0034;
/** Pixel je Millisekunde: so langsam bessert man nach, so schnell will man weit herum. */
const SLOW = 0.08, QUICK = 0.9;
/** Auf dem Grün ist das Ziel viel näher: dort darf derselbe Fingerweg weiter drehen. */
const REACH = { shot: 1, putt: 1.35 };
/** Bogenmaß je Druck auf eine Pfeiltaste. */
export const STEP = { shot: 0.008, putt: 0.0048 };

/** Wischen dreht den Schlag. Langsam geht es ganz fein, schnell mit einem Wisch quer über die Bahn. */
export const steer = (pixels: number, ms: number, mode: Aiming['mode'] = 'shot'): number => pixels * REACH[mode] * mix(FINE, WIDE, smooth(SLOW, QUICK, Math.abs(pixels) / Math.max(1, ms)));
