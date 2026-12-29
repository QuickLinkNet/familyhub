import type { Who } from '../golfer/looks';
import type { Wear } from '../golfer/wardrobe';
import type { Greeting } from '../model/emotes';
import type { Mode } from '../model/legs';
import type { HoleId } from '../model/hole';
import type { Result } from '../model/standings';
import type { Wind } from '../model/flight';
import type { Lie, Stroke } from '../model/stroke';

/** Ein gezählter Schlag zum Nachspielen, fortlaufend nummeriert. */
export interface Move { n: number; leg: number; seat: number; stroke: Stroke; lie: Lie }

/** Sicht vom Server (GolfRules::view). `order`, `looks`, `wears`, `chosen` und `lies` gehören Platz für Platz zusammen. */
export interface GolfView {
  /** Personen in Sitzreihenfolge */
  order: string[];
  /** Wer ist dran? `null`, wenn alle fertig sind. */
  turnId: string | null;
  /** Zählt jeden Schlag */
  moves: number;
  finished: boolean;
  /** Neue Nummer mit jeder Runde */
  game: number;
  mode: Mode;
  holes: HoleId[];
  /** Abschnitt, in dem der Server gerade ist, und der Stand von `moves`, als er begann */
  leg: number;
  from: number;
  /** Ergebnisse der fertigen Abschnitte, je Platz */
  card: Result[][];
  /** Wo die Bälle am Ende des letzten fertigen Abschnitts lagen */
  last: Lie[] | null;
  looks: Who[];
  wears: Wear[];
  chosen: boolean[];
  wind: Wind;
  lies: Lie[];
  recent: Move[];
  /** Die letzten Grüße */
  emotes: Greeting[];
}
