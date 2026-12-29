import type { Who } from '../golfer/looks';
import type { Wind } from '../model/flight';
import type { Lie, Stroke } from '../model/stroke';

/** Ein gezählter Schlag zum Nachspielen, fortlaufend nummeriert. */
export interface Move { n: number; seat: number; stroke: Stroke; lie: Lie }

/** Sicht vom Server (GolfRules::view). `order`, `looks`, `chosen` und `lies` gehören Platz für Platz zusammen. */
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
  looks: Who[];
  chosen: boolean[];
  wind: Wind;
  lies: Lie[];
  recent: Move[];
}
