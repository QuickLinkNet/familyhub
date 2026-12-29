import { ReplayRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTimedMessage } from '../../../../hooks/useTimedMessage';
import { noteActivity } from '../../../wall/hooks/useIdleTimer';
import type { RoomControl } from '../../online/useRoom';
import { CourseView } from '../components/CourseView';
import { GolfResult } from '../components/GolfResult';
import { Ranking } from '../components/Ranking';
import { scoreText, standings, winnerTitle } from '../model/standings';
import { playerOf, type Player } from '../play/referee';
import { openReferee, type RoundLinks } from './openReferee';
import type { GolfView } from './types';

interface OnlineRoundProps {
  code: string;
  myId: string;
  view: GolfView;
  control: RoomControl<GolfView>;
  onLeave: () => void;
  onExit: () => void;
}

/** So lange gehört das Bild am Ende noch dem Jubel (ms). */
const JOY = 1800;

/** Eine laufende Runde: Die 3D-Bahn bleibt stehen, auch wenn „Nochmal“ eine neue beginnt. */
export function OnlineRound({ code, myId, view, control, onLeave, onExit }: OnlineRoundProps) {
  const { room, apply, notice, actionError, isHost, hostName, busy, start, leave } = control;
  const [warning, warn] = useTimedMessage(6000);
  const people = room?.players;
  const players = useMemo<Player[]>(
    () => view.order.map((id, seat) => playerOf(id, people?.find(person => person.id === id)?.name ?? '?', view.looks[seat], id === myId)),
    [view.order, view.looks, people, myId]
  );

  const [links] = useState<RoundLinks>(() => ({ apply, warn }));
  useEffect(() => { Object.assign(links, { apply, warn }); });
  const [referee] = useState(() => openReferee(code, view, players, links));
  useEffect(() => { referee.update(view, players); }, [referee, view, players]);
  // Wer den anderen zuschaut, tippt nicht. Der Wandmodus soll trotzdem nicht dazwischenkommen.
  useEffect(noteActivity, [view.moves]);

  // Das Ergebnis kommt erst, wenn auch hier der letzte Ball liegt
  const [over, setOver] = useState(0);
  const ended = () => { const { game } = referee; window.setTimeout(() => setOver(game), JOY); };
  const table = standings(view.lies);
  const mine = view.order.indexOf(myId);

  return (
    <CourseView referee={referee} notice={notice ?? warning} onBack={onLeave} onEnded={ended}>
      {view.finished && over === view.game && (
        <GolfResult title={winnerTitle(table, players.map(player => player.name), mine)} detail={`Du: ${scoreText(view.lies[mine])}`} actions={<>
          {isHost && <Button variant="contained" size="large" startIcon={<ReplayRounded />} disabled={busy} onClick={start}>Nochmal</Button>}
          <Button onClick={() => leave(onLeave)}>Spiel verlassen</Button>
          <Button onClick={() => leave(onExit)}>Andere Spiele</Button>
        </>}>
          <Ranking players={players} standings={table} />
          {!isHost && <p>Wenn {hostName} nochmal startet, geht es hier weiter.</p>}
          {actionError && <p className="fh-lobby-error" role="alert">{actionError}</p>}
        </GolfResult>
      )}
    </CourseView>
  );
}
