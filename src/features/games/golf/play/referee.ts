import { LOOKS } from '../golfer/looks.ts';
import type { Look, PetId, Who } from '../golfer/looks.ts';
import { dressed, glowOf, petOf } from '../golfer/wardrobe.ts';
import type { Glow, Wear } from '../golfer/wardrobe.ts';
import type { EmoteId, Greeting } from '../model/emotes.ts';
import type { Wind } from '../model/flight.ts';
import type { Leg, Mode } from '../model/legs.ts';
import type { Result } from '../model/standings.ts';
import type { Lie, Stroke } from '../model/stroke.ts';
import type { Streaks } from './streaks.ts';

export interface Player {
  id: string;
  name: string;
  /** Farbe am Ball und an den Schildern: immer die der Figur. So ist sie in jeder Runde eindeutig. */
  color: string;
  who: Who;
  /** Die Figur mit allem, was sie gerade trägt. */
  look: Look;
  glow: Glow;
  /** Das Caddie-Tierchen an ihrer Seite. */
  pet: PetId;
  /** Wird dieser Ball an diesem Gerät geschlagen? */
  mine: boolean;
}
export const playerOf = (id: string, name: string, who: Who, mine: boolean, wear: Wear = {}): Player => ({ id, name, who, mine, color: LOOKS[who].top[0], look: dressed(who, wear), glow: glowOf(wear), pet: petOf(wear) });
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
  /** Perfekte Treffer hintereinander, je Person. Lebt so lange wie die Runde, auch über mehrere Bahnen. */
  readonly streaks: Streaks;
  /** Platz des Nächsten. `done`: alle fertig. `null`: noch nicht entschieden. */
  next: () => number | 'done' | null;
  /** Hier wurde geschlagen. */
  struck: (seat: number, stroke: Stroke, lie: Lie) => void;
  /** Ein Schlag von einem anderen Gerät, der jetzt zu zeigen ist. */
  incoming: () => Shown | null;
  /** Kurz grüßen. Gibt es nur, wenn andere mitspielen. */
  greet?: (emote: EmoteId) => void;
  /** Neue Grüße der anderen, jeder kommt genau einmal. */
  greetings?: () => Greeting[];
}
export const placeOf = ({ game, leg }: Pick<Referee, 'game' | 'leg'>) => `${game}/${leg}`;
