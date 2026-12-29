import { LOOKS } from '../golfer/looks.ts';
import type { Who } from '../golfer/looks.ts';
import type { Wind } from '../model/flight';
import type { Lie, Stroke } from '../model/stroke';

export interface Player {
  id: string;
  name: string;
  /** Farbe am Ball und an den Schildern: immer die Kleidung der Figur. So ist sie in jeder Runde eindeutig. */
  color: string;
  who: Who;
  /** Wird dieser Ball an diesem Gerät geschlagen? */
  mine: boolean;
}
export const playerOf = (id: string, name: string, who: Who, mine: boolean): Player => ({ id, name, who, mine, color: LOOKS[who].top[0] });
export interface Shown { stroke: Stroke; lie: Lie }

/** Wer ist dran, und wo liegen die Bälle? Allein entscheidet das Gerät, online der Server. Das Spielfeld fragt nur hier. */
export interface Referee {
  /** Zählt mit jeder neuen Runde hoch. Dann beginnt das Spielfeld von vorn. */
  readonly game: number;
  readonly players: Player[];
  readonly wind: Wind;
  readonly lies: Lie[];
  /** Platz des Nächsten. `done`: alle fertig. `null`: noch nicht entschieden. */
  next: () => number | 'done' | null;
  /** Hier wurde geschlagen. */
  struck: (seat: number, stroke: Stroke, lie: Lie) => void;
  /** Ein Schlag von einem anderen Gerät, der jetzt zu zeigen ist. */
  incoming: () => Shown | null;
}
