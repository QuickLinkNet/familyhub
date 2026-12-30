import { ReplayRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTimedMessage } from '../../../../hooks/useTimedMessage';
import { noteActivity } from '../../../wall/hooks/useIdleTimer';
import type { RoomControl } from '../../online/useRoom';
import type { CareerControl } from '../career/useCareer';
import { CourseView, type Aid } from '../components/CourseView';
import { Earnings } from '../components/Earnings';
import { GolfResult } from '../components/GolfResult';
import { NextButton } from '../components/NextButton';
import { Ranking } from '../components/Ranking';
import { legName, resultTitle, scoreText, standings, winnerTitle } from '../model/standings';
import { placeOf, playerOf, type Player } from '../play/referee';
import type { Tally } from '../play/tally';
import { openReferee, type RoundLinks } from './openReferee';
import type { GolfView } from './types';

interface OnlineRoundProps {
  code: string;
  myId: string;
  view: GolfView;
  control: RoomControl<GolfView>;
  career: CareerControl;
  aid: Aid;
  onLeave: () => void;
  onExit: () => void;
}

/** So lange gehört das Bild am Ende noch dem Jubel, und so lange steht ein Zwischenstand höchstens (ms). */
const JOY = 1800, PAUSE = 12_000;

/** Eine laufende Runde. Jedes Gerät geht nach einem Zwischenstand selbst weiter, „Nochmal“ beginnt für alle neu. */
export function OnlineRound({ code, myId, view, control, career, aid, onLeave, onExit }: OnlineRoundProps) {
  const { room, apply, notice, actionError, isHost, hostName, busy, start, leave } = control;
  const [warning, warn] = useTimedMessage(6000);
  const people = room?.players;
  const players = useMemo<Player[]>(
    () => view.order.map((id, seat) => playerOf(id, people?.find(person => person.id === id)?.name ?? '?', view.looks[seat], id === myId, view.wears[seat])),
    [view.order, view.looks, view.wears, people, myId]
  );

  const [links] = useState<RoundLinks>(() => ({ apply, warn }));
  useEffect(() => { Object.assign(links, { apply, warn }); });
  const [referee] = useState(() => openReferee(code, view, players, links));
  // Wo dieses Gerät gerade ist. Der Schiedsrichter selbst bleibt dasselbe Objekt.
  const [place, setPlace] = useState(() => placeOf(referee));
  useEffect(() => { referee.update(view, players); setPlace(placeOf(referee)); }, [referee, view, players]);
  // Wer den anderen zuschaut, tippt nicht. Der Wandmodus soll trotzdem nicht dazwischenkommen.
  useEffect(noteActivity, [view.moves]);

  // Das Ergebnis kommt erst, wenn auch hier der letzte Ball liegt
  const [over, setOver] = useState('');
  const { mode, legs, leg, card } = referee, mine = view.order.indexOf(myId);
  const ended = (tally: Tally) => {
    const here = placeOf(referee), result = referee.card[referee.leg][mine], { store } = career;
    store?.report({ key: `online-${here.replace('/', '-')}`, type: 'leg', hole: legs[referee.leg].hole, mode, tally, ...result });
    if (referee.last) store?.report({ key: `online-${referee.game}-round`, type: 'round' });
    window.setTimeout(() => setOver(here), JOY);
  };
  const next = () => { career.store?.read(); referee.advance(); setPlace(placeOf(referee)); };
  const again = () => { career.store?.read(); start(); };

  const board = () => {
    if (over !== place || !card[leg]) return null;
    const own = card[leg][mine], news = <Earnings news={career.news} />;
    if (!referee.last) {
      return (
        <GolfResult title={resultTitle(mode, legs[leg].hole, own)} detail={`Zwischenstand nach ${legName(legs, leg)}`} actions={<NextButton key={place} label={`Weiter: ${legName(legs, leg + 1)}`} afterMs={PAUSE} onNext={next} />}>
          <Ranking players={players} mode={mode} legs={legs} card={card} />
          {news}
        </GolfResult>
      );
    }
    return (
      <GolfResult title={winnerTitle(mode, standings(mode, card), players.map(player => player.name), mine)} detail={`Du: ${scoreText(mode, legs.map(({ hole }) => hole), card.map(entry => entry[mine]))}`} actions={<>
        {isHost && <Button variant="contained" size="large" startIcon={<ReplayRounded />} disabled={busy} onClick={again}>Nochmal</Button>}
        <Button onClick={() => leave(onLeave)}>Spiel verlassen</Button>
        <Button onClick={() => leave(onExit)}>Andere Spiele</Button>
      </>}>
        <Ranking players={players} mode={mode} legs={legs} card={card} />
        {news}
        {!isHost && <p>Wenn {hostName} nochmal startet, geht es hier weiter.</p>}
        {actionError && <p className="fh-lobby-error" role="alert">{actionError}</p>}
      </GolfResult>
    );
  };

  return <CourseView key={legs[leg].hole} place={place} referee={referee} bag={career.store} aid={aid} notice={notice ?? warning} onBack={onLeave} onEnded={ended}>{board()}</CourseView>;
}
