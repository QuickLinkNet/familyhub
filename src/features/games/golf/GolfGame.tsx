import { GolfCourseRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useActionFeedback } from '../../../hooks/useActionFeedback';
import { LobbyAction } from '../online/LobbyAction';
import { onlineApi } from '../online/onlineApi';
import { OpenRooms } from '../online/OpenRooms';
import { useGameStore, type GameSave } from '../progress/useGameSave';
import { leaveGameState } from '../utils/gameExit';
import { FigurePicker } from './components/FigurePicker';
import { GolfFrame } from './components/GolfFrame';
import { readGolfSave, recordOf, withRecord } from './golfSave';
import { FACES } from './golfer/faces';
import { LOOKS, type Who } from './golfer/looks';
import { SoloRound } from './modes/SoloRound';
import { GolfOnlineRoom } from './online/GolfOnlineRoom';
import '../online/lobby.css';
import './components/golf.css';

type View = { kind: 'lobby' } | { kind: 'setup' } | { kind: 'solo' } | { kind: 'room'; code: string };

/** Zuerst die Lobby: weiterspielen, mitspielen oder neu beginnen. Die Figur wählt man erst danach. */
export function GolfGame({ me, saved, demo = false }: { me: { id: string; name: string }; saved: GameSave; demo?: boolean }) {
  const navigate = useNavigate();
  const feedback = useActionFeedback();
  const [view, setView] = useState<View>({ kind: 'lobby' });
  const [save, setSave] = useState(() => readGolfSave(saved.initial));
  useGameStore(saved, save);
  const who = save.who ?? 'miriam';
  const lobby = useCallback(() => setView({ kind: 'lobby' }), []);
  const exit = () => navigate(demo ? '/games/library-demo' : '/games', { state: leaveGameState });
  const pick = (next: Who) => setSave(current => ({ ...current, who: next }));
  const enter = (code: string) => setView({ kind: 'room', code });
  const openRoom = () => void feedback.run(async () => enter((await onlineApi.open('golf')).code), { failure: 'Das Spiel ließ sich nicht eröffnen. Bist du mit dem Internet verbunden?' });

  if (view.kind === 'solo') {
    return <SoloRound me={me} who={who} record={recordOf(save)} onHoled={strokes => setSave(current => withRecord(current, strokes))} onBack={() => setView({ kind: 'setup' })} onExit={exit} />;
  }
  if (view.kind === 'room') return <GolfOnlineRoom key={view.code} code={view.code} myId={me.id} who={who} onPick={pick} onLeave={lobby} onExit={exit} />;
  if (view.kind === 'setup') {
    return (
      <GolfFrame>
        <FigurePicker who={who} onPick={pick} />
        <div className="fh-lobby-buttons">
          <Button variant="contained" size="large" startIcon={<GolfCourseRounded />} onClick={() => { pick(who); setView({ kind: 'solo' }); }}>Zum Abschlag</Button>
          <Button onClick={lobby}>Zurück</Button>
        </div>
      </GolfFrame>
    );
  }
  return (
    <GolfFrame>
      <img className="golf-hero" src={`${import.meta.env.BASE_URL}game-art/windinsel.webp`} alt="" />
      <div className="fh-lobby-actions">
        {save.who && <LobbyAction icon={<img src={FACES[save.who]} alt="" />} title="Wie letztes Mal" hint={`Allein mit ${LOOKS[save.who].name}`} onClick={() => setView({ kind: 'solo' })} />}
        <LobbyAction icon="⛳" title="Neues Spiel" hint="Allein auf die Bahn, Figur wählen" onClick={() => setView({ kind: 'setup' })} />
        {!demo && <LobbyAction icon="📱" title="Online-Spiel eröffnen" hint="2 bis 4 Personen, jede am eigenen Gerät" onClick={openRoom} />}
      </div>
      {!demo && <OpenRooms game="golf" myId={me.id} onJoined={enter} />}
      <UndoToast message={feedback.message} error={feedback.isError} />
    </GolfFrame>
  );
}
