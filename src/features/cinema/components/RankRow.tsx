import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { flameSum } from '../utils/ranking';
import { shortFacts } from '../utils/texts';
import { DuoMeter } from './DuoMeter';
import { MiniPoster } from './MiniPoster';

/** Eine Zeile einer Rangliste: Platz, Plakat, Titel und rechts, was dazu zählt. */
export function RankRow({ place, title, children }: { place: number; title: CinemaTitle; children: ReactNode }) {
  return (
    <li>
      <Link className="fh-rank-row" to={`/cinema/${title.id}`}>
        <span className="fh-rank-place">{place}</span>
        <MiniPoster title={title} />
        <span className="fh-rank-text"><b>{title.title}</b><small>{shortFacts(title)}</small></span>
        {children}
      </Link>
    </li>
  );
}

/** Zeile der gemeinsamen Liste mit Zehner-Balken und Summe. */
export function CommonRow({ place, title }: { place: number; title: CinemaTitle }) {
  const { members } = useCinemaRoom();
  return <RankRow place={place} title={title}><span className="fh-rank-common"><DuoMeter title={title} /><em>{flameSum(title, members)}</em></span></RankRow>;
}
