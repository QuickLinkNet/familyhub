import { CloseRounded, PlayArrowRounded } from '@mui/icons-material';
import { Button, IconButton } from '@mui/material';
import { useState, type CSSProperties } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import { useSwipe } from '../hooks/useSwipe';
import type { CinemaNight, CinemaTitle } from '../types/cinema';
import { shortFacts } from '../utils/texts';
import { Flame } from './FlameScale';
import { PosterImage } from './PosterImage';
import { TrailerFrame } from './TrailerFrame';

interface SwipeDeckProps {
  night: CinemaNight;
  onVote: (titleId: string, wants: boolean) => void;
  onStop: () => void;
}

/** Der Stapel: Nein nach links, Ja nach rechts. Wie die andere Person abstimmt, erfährt hier niemand. */
export function SwipeDeck({ night, onVote, onStop }: SwipeDeckProps) {
  const { titles, partner } = useCinemaRoom();
  // Eigene Entscheidungen gelten sofort, auch wenn der Server sie noch nicht bestätigt hat.
  const [decided, setDecided] = useState<ReadonlySet<string>>(new Set());
  const [trailer, setTrailer] = useState(false);
  const stack = night.cards
    .filter(id => !decided.has(id) && !night.votes.some(vote => vote.titleId === id))
    .flatMap(id => titles.find(title => title.id === id) ?? []);
  const top: CinemaTitle | undefined = stack[0];
  const { offset, leaving, decide, handlers } = useSwipe(top?.id, wants => {
    if (!top) return;
    setDecided(current => new Set(current).add(top.id));
    setTrailer(false);
    onVote(top.id, wants);
  });
  const progress = night.swiped.find(entry => entry.memberId === partner?.id)?.count ?? 0;
  const partnerLine = partner && (
    <div className="fh-stage-quiet" role="status">
      <MemberAvatar name={partner.name} color={partner.color} />
      {progress === 0 ? `${partner.name} bekommt gerade Bescheid` : progress >= night.cards.length ? `${partner.name} ist fertig` : `${partner.name} wischt mit, ${progress} von ${night.cards.length}`}
    </div>
  );
  if (!top) {
    return <div className="fh-swipe"><h2>Alle Karten durch!</h2><p className="fh-stage-note">{partner ? `Jetzt fehlt nur noch ${partner.name}.` : 'Heute war nichts dabei.'}</p>{partnerLine}<Button className="is-clear" onClick={onStop}>Kinoabend beenden</Button></div>;
  }
  const wants = leaving ?? (Math.abs(offset) > 24 ? offset > 0 : null);
  return (
    <div className="fh-swipe">
      {trailer && top.trailer ? <TrailerFrame trailer={top.trailer} title={top.title} onClose={() => setTrailer(false)} /> : (
        <div className="fh-swipe-stack">
          {stack.slice(0, 3).reverse().map(title => {
            const isTop = title.id === top.id;
            return (
              <div
                key={title.id}
                className={`fh-swipe-card${isTop ? ` is-top${leaving === null ? '' : leaving ? ' is-yes' : ' is-no'}` : ''}`}
                style={isTop ? { '--swipe': `${offset}px`, '--tilt': `${offset / 18}deg` } as CSSProperties : { '--depth': stack.indexOf(title) } as CSSProperties}
                {...(isTop ? handlers : {})}
              >
                <PosterImage title={title.title} kind={title.kind} file={title.poster} />
                {isTop && wants !== null && <span className={`fh-swipe-word ${wants ? 'is-yes' : 'is-no'}`} aria-hidden="true">{wants ? 'Ja!' : 'Heute nicht'}</span>}
              </div>
            );
          })}
        </div>
      )}
      <div className="fh-swipe-text" aria-live="polite"><h2>{top.title}</h2><p>{[shortFacts(top), top.included[0]].filter(Boolean).join(' · ')}</p></div>
      <div className="fh-swipe-buttons">
        <IconButton className="is-no" aria-label="Heute nicht" onClick={() => decide(false)}><CloseRounded /></IconButton>
        {top.trailer && <IconButton className="is-trailer" aria-label="Trailer ansehen" onClick={() => setTrailer(!trailer)}><PlayArrowRounded /></IconButton>}
        <IconButton className="is-yes" aria-label="Ja, heute" onClick={() => decide(true)}><Flame /></IconButton>
      </div>
      {partnerLine}
      <button type="button" className="fh-stage-link" onClick={onStop}>Kinoabend beenden</button>
    </div>
  );
}
