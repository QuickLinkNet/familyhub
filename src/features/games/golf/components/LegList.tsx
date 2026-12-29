import type { Leg, Mode } from '../model/legs';
import { legName, resultText, starsFor, type Result } from '../model/standings';
import { HoleStars } from './HoleStars';

/** Alle Abschnitte einer Runde untereinander, wenn man allein spielt. */
export function LegList({ mode, legs, results }: { mode: Mode; legs: Leg[]; results: Result[] }) {
  return (
    <ol className="golf-legs">
      {results.map((result, index) => (
        <li key={index}>
          <strong>{legName(legs, index)}</strong>
          <HoleStars small count={starsFor(mode, legs[index].hole, result)} />
          <span>{resultText(mode, result)}</span>
        </li>
      ))}
    </ol>
  );
}
