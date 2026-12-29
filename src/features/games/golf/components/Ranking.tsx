import type { CSSProperties } from 'react';
import { FACES } from '../golfer/faces';
import type { Leg, Mode } from '../model/legs';
import { resultText, standings, starsFor, totalText, worthOf, type Result } from '../model/standings';
import type { Player } from '../play/referee';
import { HoleStars } from './HoleStars';

/** Gemeinsame Rangliste. Nach einem Abschnitt stehen Sterne dabei, danach die einzelnen Ergebnisse. Gleiches Ergebnis, gleicher Platz. */
export function Ranking({ players, mode, legs, card }: { players: Player[]; mode: Mode; legs: Leg[]; card: Result[][] }) {
  const single = card.length === 1;
  return (
    <ol className="golf-ranking">
      {standings(mode, card).map(({ seat, place, total }) => {
        const player = players[seat];
        const results = card.map(leg => leg[seat]);
        return (
          <li key={player.id} className={place === 1 ? 'is-first' : undefined} style={{ '--tone': player.color } as CSSProperties}>
            <span>{place}.</span>
            <img src={FACES[player.who]} alt="" />
            <strong>{player.name}</strong>
            <span className="golf-ranking-score">
              {single ? <HoleStars small count={starsFor(mode, legs[0].hole, results[0])} /> : <small>{results.map(result => totalText(mode, worthOf(mode, result)).replace(/ .*/, '')).join(' · ')}</small>}
              <span>{single ? resultText(mode, results[0]) : totalText(mode, total)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
