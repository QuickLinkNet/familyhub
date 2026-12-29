import type { CSSProperties } from 'react';
import { FACES } from '../golfer/faces';
import { starsOf } from '../model/round';
import { strokesText, type Standing } from '../model/standings';
import type { Player } from '../play/referee';
import { HoleStars } from './HoleStars';

/** Gemeinsame Rangliste am Ende der Bahn. Gleich viele Schläge, gleicher Platz. */
export function Ranking({ players, standings }: { players: Player[]; standings: Standing[] }) {
  return (
    <ol className="golf-ranking">
      {standings.map(({ seat, place, strokes, holed }) => {
        const player = players[seat];
        return (
          <li key={player.id} className={place === 1 ? 'is-first' : undefined} style={{ '--tone': player.color } as CSSProperties}>
            <span>{place}.</span>
            <img src={FACES[player.who]} alt="" />
            <strong>{player.name}</strong>
            <span className="golf-ranking-score"><HoleStars small count={starsOf(strokes, holed)} /><span>{holed ? strokesText(strokes) : 'aufgehoben'}</span></span>
          </li>
        );
      })}
    </ol>
  );
}
