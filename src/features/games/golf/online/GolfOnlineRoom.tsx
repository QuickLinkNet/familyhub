import { Button } from '@mui/material';
import { useEffect, useRef } from 'react';
import { StatePanel } from '../../../../components/molecules/StatePanel';
import { useRoom } from '../../online/useRoom';
import { WaitingRoom } from '../../online/WaitingRoom';
import { FigurePicker } from '../components/FigurePicker';
import { GolfFrame } from '../components/GolfFrame';
import type { Who } from '../golfer/looks';
import { OnlineRound } from './OnlineRound';
import type { GolfView } from './types';

interface GolfOnlineRoomProps {
  code: string;
  myId: string;
  who: Who;
  onPick: (who: Who) => void;
  onLeave: () => void;
  onExit: () => void;
}

/** Golf online für 2 bis 4 Personen: Warteraum mit Figurenwahl, reihum über die Bahn, Rangliste. */
export function GolfOnlineRoom({ code, myId, who, onPick, onLeave, onExit }: GolfOnlineRoomProps) {
  const control = useRoom<GolfView>(code, myId);
  const { room, notice, busy, move } = control;
  const view = room?.game ?? null;
  const seat = view ? view.order.indexOf(myId) : -1;
  const mustChoose = view !== null && !view.finished && seat >= 0 && !view.chosen[seat];

  // Die Wunschfigur aus dem Warteraum anmelden, sobald die Runde läuft: einmal je Runde
  const asked = useRef(0);
  useEffect(() => {
    if (!view || !mustChoose || busy || asked.current === view.game) return;
    asked.current = view.game;
    move({ type: 'look', who });
  }, [busy, move, mustChoose, view, who]);

  if (view && room?.status !== 'closed') return <OnlineRound code={code} myId={myId} view={view} control={control} onLeave={onLeave} onExit={onExit} />;
  return (
    <GolfFrame>
      {!room && <StatePanel emoji="⛳" title={notice ?? 'Einen Moment …'} action={notice ? <Button onClick={onLeave}>Zurück</Button> : undefined} />}
      {room?.status === 'closed' && <StatePanel emoji="🚪" title="Das Spiel wurde beendet." action={<Button variant="contained" onClick={onLeave}>Zurück</Button>} />}
      {room && room.status !== 'closed' && <WaitingRoom room={room} control={control} onLeave={onLeave}><FigurePicker who={who} onPick={onPick} /></WaitingRoom>}
    </GolfFrame>
  );
}
