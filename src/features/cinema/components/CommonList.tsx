import { AddRounded } from '@mui/icons-material';
import { Button, ButtonBase } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { topPlaces } from '../constants/labels';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { flameSum } from '../utils/ranking';
import { DuoMeter } from './DuoMeter';
import { MiniPoster } from './MiniPoster';
import { RankingDialog } from './RankingDialog';
import { CommonRow } from './RankRow';

interface CommonListProps {
  /** Die ganze gemeinsame Rangliste. */
  ranked: CinemaTitle[];
  /** Platz 1 steht schon auf der Leinwand. */
  leaderOnScreen: boolean;
  /** Zeilen statt Plakate, am Handy. */
  rows?: boolean;
}

/** „Unsere Top 10“: Plakate mit Platznummer, am Handy als Zeilen. */
export function CommonList({ ranked, leaderOnScreen, rows = false }: CommonListProps) {
  const { members, partner, open } = useCinemaRoom();
  const [all, setAll] = useState(false);
  const first = leaderOnScreen ? 1 : 0;
  const shown = ranked.slice(first, topPlaces);
  const free = Math.max(0, (shown.length < 5 ? 5 : 10) - shown.length - 1);
  return (
    <section className="fh-common-list">
      <header>
        <h2>{partner ? 'Unsere Top 10' : 'Als Nächstes'}</h2>
        <small>{partner ? <>Eure Flammen zusammengezählt. Gleichstand? Dann zählt, was ihr <b>beide</b> wollt.</> : 'Was am meisten brennt, steht vorn.'}</small>
        {ranked.length > topPlaces && <Button size="small" onClick={() => setAll(true)}>Alle {ranked.length} ansehen</Button>}
      </header>
      {rows ? <div className="fh-glass fh-rank-list is-plain"><ol>{shown.map((title, index) => <CommonRow key={title.id} place={index + first + 1} title={title} />)}</ol></div> : (
        <ol className="fh-poster-ranks">
          {shown.map((title, index) => (
            <li key={title.id}>
              <Link className="fh-poster-rank" to={`/cinema/${title.id}`} aria-label={`Platz ${index + first + 1}: ${title.title}`}>
                <span className="fh-poster-number" aria-hidden="true">{index + first + 1}</span>
                <MiniPoster title={title} size="normal" />
                <span className="fh-poster-sum"><DuoMeter title={title} /><em>{flameSum(title, members)}</em></span>
              </Link>
            </li>
          ))}
          {Array.from({ length: free }, (_, index) => <li key={index} className="fh-poster-rank is-free" aria-hidden="true"><span className="fh-poster-number">{shown.length + first + index + 1}</span><span className="fh-mini-poster" /></li>)}
          <li><ButtonBase className="fh-poster-rank is-add" onClick={() => open({ kind: 'add' })}><span className="fh-mini-poster"><AddRounded /><b>Eintragen</b></span></ButtonBase></li>
        </ol>
      )}
      {all && <RankingDialog title={partner ? 'Unsere Liste' : 'Deine Liste'} onClose={() => setAll(false)}>{ranked.map((title, index) => <CommonRow key={title.id} place={index + 1} title={title} />)}</RankingDialog>}
    </section>
  );
}
