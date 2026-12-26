import { CloseRounded, PlayArrowRounded } from '@mui/icons-material';
import { Button, IconButton } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { SwipeStack } from '../../../components/organisms/SwipeStack';
import { useSwipeDeck } from '../../../hooks/useSwipeDeck';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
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
  const [trailer, setTrailer] = useState(false);
  const cards = night.cards.flatMap(id => titles.find(title => title.id === id) ?? []);
  const deck = useSwipeDeck<CinemaTitle>(cards, night.votes.map(vote => vote.titleId), (id, wants) => { setTrailer(false); onVote(id, wants); });
  const { top, swipe: { decide } } = deck;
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
  return (
    <div className="fh-swipe">
      {trailer && top.trailer ? <TrailerFrame trailer={top.trailer} title={top.title} onClose={() => setTrailer(false)} /> : (
        <SwipeStack deck={deck} words={{ yes: 'Ja!', no: 'Heute nicht' }}>{title => <PosterImage title={title.title} kind={title.kind} file={title.poster} />}</SwipeStack>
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
