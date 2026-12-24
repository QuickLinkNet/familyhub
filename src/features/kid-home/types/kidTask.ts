/** Eine Zeile in „Meine Aufgaben“, egal ob Aufgabe oder Karte von der Tafel. */
export interface KidTask {
  id: string;
  title: string;
  emoji: string;
  points: number;
  done: boolean;
  /** Abgehakt, Eltern müssen noch zustimmen. */
  waiting: boolean;
  overdue: boolean;
  allowed: boolean;
  complete: () => void;
}
