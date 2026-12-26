import { LiveTvRounded, PlayArrowRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { flameSum } from '../utils/ranking';
import { shortFacts } from '../utils/texts';
import { DuoMeter } from './DuoMeter';
import { PosterImage } from './PosterImage';
import { TrailerFrame } from './TrailerFrame';

interface CinemaScreenProps {
  title: CinemaTitle;
  tag: ReactNode;
  /** Zusätzliche Zeile unter dem Titel, bei Serien die Folge. */
  children?: ReactNode;
  actions?: (playTrailer?: () => void) => ReactNode;
  /** Kleine Karte oben rechts. */
  aside?: ReactNode;
  /** Gemeinsame Zahl mit Balken. */
  showSum?: boolean;
  /** Detailseite: Der Titel steht schon darüber, der Knopf für den Trailer ist groß. */
  plain?: boolean;
}

/** Die Leinwand: Szenenbild mit Lichtschein in dessen Farben. Der Trailer läuft direkt darin. */
export function CinemaScreen({ title, tag, children, actions, aside, showSum = false, plain = false }: CinemaScreenProps) {
  const { members } = useCinemaRoom();
  const [playing, setPlaying] = useState(false);
  const play = title.trailer ? () => setPlaying(true) : undefined;
  const picture = <PosterImage title={title.title} kind={title.kind} file={title.backdrop} size="wide" />;
  return (
    <section className={`fh-screen${plain ? ' is-plain' : ''}`} aria-label={title.title}>
      <div className="fh-screen-glow" aria-hidden="true">{picture}</div>
      <div className="fh-screen-picture">
        {playing && title.trailer ? <TrailerFrame trailer={title.trailer} title={title.title} onClose={() => setPlaying(false)} /> : <>
          {picture}
          <span className="fh-screen-tag">{tag}</span>
          {play && <ButtonBase className="fh-screen-play" aria-label="Trailer abspielen" onClick={play}><PlayArrowRounded /></ButtonBase>}
          {aside}
          {!plain && (
            <div className="fh-screen-foot">
              <div className="fh-screen-text">
                <h2><Link to={`/cinema/${title.id}`}>{title.title}</Link></h2>
                <p>{[shortFacts(title), title.kind === 'movie' && title.year].filter(Boolean).join(' · ')}{title.included[0] && <> · <LiveTvRounded />{title.included[0]}</>}</p>
                {children}
                {actions && <div className="fh-screen-actions">{actions(play)}</div>}
              </div>
              {showSum && (
                <div className="fh-screen-sum">
                  <span><b>{flameSum(title, members)}</b><small>von {members.length * 5}</small></span>
                  <DuoMeter title={title} />
                  <span className="fh-screen-faces">{members.map(member => <MemberAvatar key={member.id} name={member.name} color={member.color} />)}</span>
                </div>
              )}
            </div>
          )}
        </>}
      </div>
    </section>
  );
}
