export interface UseNow {
  /** Offener Dialog, laufende Eingabe oder ein Spiel: Da ginge etwas verloren. */
  busy: boolean;
  /** Letztes Tippen, Klicken oder Tastendruck, in Millisekunden. */
  touchedAt: number;
  /** Seit wann die App wieder zu sehen ist. */
  shownAt: number;
  now: number;
}

const quiet = 30 * 60_000;

/** Neu laden, ohne jemanden zu stören: noch nichts angetippt oder seit einer halben Stunde Ruhe (Wandtablet). */
export const mayReload = ({ busy, touchedAt, shownAt, now }: UseNow) => !busy && (touchedAt < shownAt || now - touchedAt > quiet);
