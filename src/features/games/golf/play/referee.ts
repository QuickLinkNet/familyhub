import { LOOKS } from '../golfer/looks.ts';
import type { Look, Who } from '../golfer/looks.ts';
import { dressed, glowOf } from '../golfer/wardrobe.ts';
import type { Glow, Wear } from '../golfer/wardrobe.ts';
import type { Wind } from '../model/flight.ts';
import type { Leg, Mode } from '../model/legs.ts';
import type { Result } from '../model/standings.ts';
import type { Lie, Stroke } from '../model/stroke.ts';

export interface Player {
  id: string;
  name: string;
  /** Farbe am Ball und an den Schildern: immer die der Figur. So ist sie in jeder Runde eindeutig. */
  color: string;
  who: Who;
  /** Die Figur mit allem, was sie gerade trägt. */
  look: Look;
  glow: Glow;
  /** Wird dieser Ball an diesem Gerät geschlagen? */
  mine: boolean;
}
export const playerOf = (id: string, name: string, who: Who, mine: boolean, wear: Wear = {}): Player => ({ id, name, who, mine, color: LOOKS[who].top[0], look: dressed(who, wear), glow: glowOf(wear) });
export interface Shown { stroke: Stroke; lie: Lie }

/** Wer ist dran, und wo liegen die Bälle? Allein entscheidet das Gerät, online der Server. Das Spielfeld fragt nur hier. */
export interface Referee {
  readonly mode: Mode;
  readonly legs: Leg[];
  /** Der Abschnitt, der hier gerade zu sehen ist. */
  readonly leg: number;
  /** Zählt mit jeder neuen Runde hoch. Ändern sich Runde oder Abschnitt, beginnt das Spielfeld von vorn. */
  readonly game: number;
  readonly players: Player[];
  readonly wind: Wind;
  readonly lies: Lie[];
  /** Ergebnisse der fertigen Abschnitte, je Platz. */
  readonly card: Result[][];
  /** Platz des Nächsten. `done`: alle fertig. `null`: noch nicht entschieden. */
  next: () => number | 'done' | null;
  /** Hier wurde geschlagen. */
  struck: (seat: number, stroke: Stroke, lie: Lie) => void;
  /** Ein Schlag von einem anderen Gerät, der jetzt zu zeigen ist. */
  incoming: () => Shown | null;
}
export const placeOf = ({ game, leg }: Pick<Referee, 'game' | 'leg'>) => `${game}/${leg}`;
