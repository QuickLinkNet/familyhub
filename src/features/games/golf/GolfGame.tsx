import { GolfCourseRounded, GroupAddRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useCallback, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useActionFeedback } from '../../../hooks/useActionFeedback';
import { LobbyAction } from '../online/LobbyAction';
import { onlineApi } from '../online/onlineApi';
import { OpenRooms } from '../online/OpenRooms';
import { useGameStore, type GameSave } from '../progress/useGameSave';
import { leaveGameState } from '../utils/gameExit';
import { useCareer } from './career/useCareer';
import { AidSwitch } from './components/AidSwitch';
import type { Aid } from './components/CourseView';
import { FamilyBoard } from './components/FamilyBoard';
import { FigurePicker } from './components/FigurePicker';
import { GolfFrame } from './components/GolfFrame';
import { GolfShop } from './components/GolfShop';
import { GolfTasks } from './components/GolfTasks';
import { SetupPicker } from './components/SetupPicker';
import { readGolfSave, recordOf, withRecord } from './golfSave';
import { FACES } from './golfer/faces';
import { LOOKS, type Who } from './golfer/looks';
import { setupText, type Setup } from './model/legs';
import { SoloRound } from './modes/SoloRound';
import { GolfOnlineRoom } from './online/GolfOnlineRoom';
import '../online/lobby.css';
import './components/golf.css';
import './components/career.css';

type View = { kind: 'lobby' | 'solo' | 'shop' | 'tasks' | 'board' } | { kind: 'setup'; online: boolean } | { kind: 'room'; code: string };

/** Zuerst die Lobby: weiterspielen, mitspielen oder neu beginnen. Bahn und Figur wählt man erst danach. */
export function GolfGame({ me, saved, demo = false }: { me: { id: string; name: string }; saved: GameSave; demo?: boolean }) {
  const navigate = useNavigate();
  const feedback = useActionFeedback();
  const career = useCareer(demo ? null : me.id);
  const [view, setView] = useState<View>({ kind: 'lobby' });
  const [save, setSave] = useState(() => readGolfSave(saved.initial));
  useGameStore(saved, save);
  const { setup } = save, who = save.who ?? 'miriam';
  const lobby = useCallback(() => setView({ kind: 'lobby' }), []);
  const exit = () => navigate(demo ? '/games/library-demo' : '/games', { state: leaveGameState });
  const pick = (next: Who) => setSave(current => ({ ...current, who: next }));
  const plan = (next: Setup) => setSave(current => ({ ...current, setup: next }));
  const aid: Aid = { on: save.help, turn: on => setSave(current => ({ ...current, help: on })) };
  const enter = (code: string) => setView({ kind: 'room', code });
  const openRoom = () => void feedback.run(async () => enter((await onlineApi.open('golf', setup)).code), { failure: 'Das Spiel ließ sich nicht eröffnen. Bist du mit dem Internet verbunden?' });
  const toast = <UndoToast message={feedback.message} error={feedback.isError} />;

  if (view.kind === 'solo') {
    return <SoloRound me={me} who={who} setup={setup} career={career} aid={aid} record={recordOf(save, setup)} onFinished={total => setSave(current => withRecord(current, setup, total))}
      onBack={() => { career.store?.read(); setView({ kind: 'setup', online: false }); }} onExit={exit} />;
  }
  if (view.kind === 'room') return <GolfOnlineRoom key={view.code} code={view.code} myId={me.id} who={who} career={career} aid={aid} onPick={pick} onLeave={lobby} onExit={exit} />;

  const page = (children: ReactNode, action?: ReactNode) => (
    <GolfFrame>
      {children}
      <div className="fh-lobby-buttons">{action}<Button onClick={lobby}>Zurück</Button></div>
      {toast}
    </GolfFrame>
  );
  if (view.kind === 'setup') {
    const { online } = view;
    return page(<>
      <SetupPicker setup={setup} onPick={plan} />
      {!online && <><FigurePicker who={who} onPick={pick} /><AidSwitch aid={aid} /></>}
    </>, online
      ? <Button variant="contained" size="large" startIcon={<GroupAddRounded />} onClick={openRoom}>Spiel eröffnen</Button>
      : <Button variant="contained" size="large" startIcon={<GolfCourseRounded />} onClick={() => { pick(who); setView({ kind: 'solo' }); }}>Zum Abschlag</Button>);
  }
  if (view.kind === 'shop' && career.career && career.store) return page(<><FigurePicker legend="Wer probiert an?" who={who} onPick={pick} /><GolfShop who={who} career={career.career} store={career.store} /></>);
  if (view.kind === 'tasks' && career.career) return page(<GolfTasks career={career.career} />);

  if (view.kind === 'board') return page(<FamilyBoard myId={me.id} first={setup.holes[0]} />);

  const { career: mine } = career, open = mine?.tasks.filter(task => !task.done).length;
  return (
    <GolfFrame>
      <img className="golf-hero" src={`${import.meta.env.BASE_URL}game-art/windinsel.webp`} alt="" />
      <div className="fh-lobby-actions">
        {save.who && <LobbyAction icon={<img src={FACES[save.who]} alt="" />} title="Wie letztes Mal" hint={`Allein mit ${LOOKS[save.who].name}, ${setupText(setup)}`} onClick={() => setView({ kind: 'solo' })} />}
        <LobbyAction icon="⛳" title="Neues Spiel" hint="Allein, Bahn und Figur wählen" onClick={() => setView({ kind: 'setup', online: false })} />
        {!demo && <LobbyAction icon="📱" title="Online-Spiel eröffnen" hint="2 bis 4 Personen, jede am eigenen Gerät" onClick={() => setView({ kind: 'setup', online: true })} />}
      </div>
      {!demo && <OpenRooms game="golf" myId={me.id} onJoined={enter} />}
      {mine && (
        <div className="fh-lobby-actions">
          <LobbyAction icon="🎩" title="Laden und Umkleide" hint={`Du hast ${mine.coins} Münzen`} onClick={() => setView({ kind: 'shop' })} />
          <LobbyAction icon="🏆" title="Familien-Bestenliste" hint="Wer führt auf welcher Bahn?" onClick={() => setView({ kind: 'board' })} />
          <LobbyAction icon="🏅" title="Aufgaben und Erfolge" hint={open ? `Heute noch ${open} offen` : 'Für heute alles geschafft'} onClick={() => setView({ kind: 'tasks' })} />
        </div>
      )}
      {toast}
    </GolfFrame>
  );
}
