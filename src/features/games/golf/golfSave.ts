import { LOOKS, type Who } from './golfer/looks.ts';
import { HOLE_IDS } from './model/holes/index.ts';
import { FIRST, legsOf, LIMIT, readSetup } from './model/legs.ts';
import type { Setup } from './model/legs.ts';
import { OUT } from './model/stroke.ts';

/** Was von Runde zu Runde bleibt. Rekorde wachsen auf dem Server nur, deshalb zählen Punkte: weniger Schläge, mehr Punkte. */
export interface GolfSave {
  /** Zuletzt gewählte Figur. `null`, solange noch keine gewählt wurde. */
  who: Who | null;
  /** Zuletzt gespielt. */
  setup: Setup;
  best: Record<string, number>;
  /** Zielhilfe: am Anfang für alle an. */
  help: boolean;
}

/** Je Spielart und Bahn ein eigener Rekord. */
const keyOf = ({ mode, holes }: Setup) => `${mode === 'near' ? 'nah' : ''}${holes.length === 1 ? holes[0] : 'alle'}`;
const KEYS = new Set((['stroke', 'near'] as const).flatMap((mode) => [...HOLE_IDS.map((id) => keyOf({ mode, holes: [id] })), keyOf({ mode, holes: HOLE_IDS })]));
/** Punkte und Ergebnis ineinander umrechnen: Schläge ganz, Meter auf den Zentimeter. */
const flip = (setup: Setup, value: number) => { const legs = legsOf(setup).length; return setup.mode === 'near' ? legs * OUT * 100 + 1 - value : legs * (LIMIT + 1) - value; };

/** Unbrauchbare Teile fallen einzeln weg. */
export function readGolfSave(saved: unknown): GolfSave {
  const { who, best, setup, help } = saved as { who?: unknown; best?: unknown; setup?: unknown; help?: unknown };
  return {
    who: typeof who === 'string' && Object.hasOwn(LOOKS, who) ? who as Who : null,
    setup: setup ? readSetup(setup) : FIRST,
    help: help !== false,
    best: Object.fromEntries(Object.entries(best ?? {}).filter(([key, points]) => KEYS.has(key) && typeof points === 'number' && points >= 1))
  };
}

/** Das beste Ergebnis bisher: Schläge oder Meter zusammen. */
export function recordOf({ best }: GolfSave, setup: Setup): number | null {
  const points = best[keyOf(setup)];
  if (points === undefined) return null;
  const value = flip(setup, points);
  return setup.mode === 'near' ? value / 100 : value;
}

export function withRecord(save: GolfSave, setup: Setup, total: number): GolfSave {
  const key = keyOf(setup), points = flip(setup, setup.mode === 'near' ? Math.round(total * 100) : total);
  return points < 1 || (save.best[key] ?? 0) >= points ? save : { ...save, best: { ...save.best, [key]: points } };
}
