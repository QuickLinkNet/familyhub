import { LOOKS, type Who } from './golfer/looks.ts';
import { LIMIT } from './model/round.ts';

/** Was von Runde zu Runde bleibt. Rekorde wachsen auf dem Server nur, deshalb zählen Punkte: weniger Schläge, mehr Punkte. */
export interface GolfSave {
  /** Zuletzt gewählte Figur. `null`, solange noch keine gewählt wurde. */
  who: Who | null;
  best: { muehlenbucht?: number };
}

/** Unbrauchbare Teile fallen einzeln weg. */
export function readGolfSave(saved: unknown): GolfSave {
  const { who, best } = saved as { who?: unknown; best?: { muehlenbucht?: unknown } };
  const points = best?.muehlenbucht;
  return {
    who: typeof who === 'string' && Object.hasOwn(LOOKS, who) ? who as Who : null,
    best: typeof points === 'number' && points >= 1 && points <= LIMIT ? { muehlenbucht: points } : {}
  };
}

/** Die wenigsten Schläge bisher. */
export const recordOf = ({ best }: GolfSave) => (best.muehlenbucht === undefined ? null : LIMIT + 1 - best.muehlenbucht);

export function withRecord(save: GolfSave, strokes: number): GolfSave {
  const record = recordOf(save);
  return record !== null && record <= strokes ? save : { ...save, best: { muehlenbucht: LIMIT + 1 - strokes } };
}
