import { CalendarMonthOutlined, PlayArrowRounded, ReplayRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import { eveningMinutes, usePlanEvening } from '../hooks/usePlanEvening';
import type { CinemaTitle } from '../types/cinema';
import { suggestedStart } from '../utils/evening';
import { PosterImage } from './PosterImage';
import { TicketStub } from './TicketStub';
import { TrailerFrame } from './TrailerFrame';

interface MatchSceneProps {
  title: CinemaTitle;
  /** Kein Treffer, nur der Vorschlag, was ihr zusammen am dringendsten wollt. */
  suggested: boolean;
  onAgain: () => void;
}

/** Der Vorhang ist auf: das Plakat zwischen euch beiden und die Eintrittskarte dazu. */
export function MatchScene({ title, suggested, onAgain }: MatchSceneProps) {
  const { me, partner, members } = useCinemaRoom();
  const evening = usePlanEvening();
  const [trailer, setTrailer] = useState(false);
  const [planned, setPlanned] = useState(false);
  const [start] = useState(() => suggestedStart(new Date()));
  const minutes = eveningMinutes(title);
  const plan = async () => { if (await evening.plan(start, minutes)) setPlanned(true); };
  const call = suggested ? 'Kein Treffer. Aber das wollt ihr zusammen am meisten:' : partner ? 'Ihr habt beide Ja gesagt' : 'Du hast Ja gesagt';
  return (
    <div className="fh-match">
      <p>{call}</p>
      <h2 className="fh-match-word">{suggested ? 'Wie wär’s?' : 'Treffer!'}</h2>
      {trailer && title.trailer ? <TrailerFrame trailer={title.trailer} title={title.title} onClose={() => setTrailer(false)} /> : (
        <div className="fh-match-poster">
          <MemberAvatar name={me.name} color={me.color} />
          <PosterImage title={title.title} kind={title.kind} file={title.poster} />
          {partner && <MemberAvatar name={partner.name} color={partner.color} />}
        </div>
      )}
      <TicketStub title={title.title} start={start} minutes={minutes} seats={members.length} />
      <div className="fh-match-actions">
        {title.trailer && !trailer && <Button className="is-light" startIcon={<PlayArrowRounded />} onClick={() => setTrailer(true)}>Trailer ansehen</Button>}
        {evening.canPlan && <Button className="is-clear" startIcon={<CalendarMonthOutlined />} disabled={planned || evening.isPending} onClick={() => void plan()}>{planned ? 'Steht im Kalender' : 'In den Kalender'}</Button>}
        <Button className="is-clear" startIcon={<ReplayRounded />} onClick={onAgain}>Noch mal</Button>
      </div>
    </div>
  );
}
