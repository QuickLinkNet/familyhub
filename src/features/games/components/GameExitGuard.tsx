import { PlayArrowRounded } from '@mui/icons-material';
import { Button, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { Outlet, useBlocker, useLocation } from 'react-router-dom';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { leavesGame, wantsToLeave } from '../utils/gameExit';

/** So lange reagiert die Frage nicht, damit schnelles Weitertippen sie nicht gleich beantwortet. */
const settleMs = 700;

function ExitQuestion({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), settleMs);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <ResponsiveDialog
      open
      width={440}
      className="fh-game-exit"
      symbol={{ icon: '🎮' }}
      title="Weiterspielen?"
      onClose={() => { if (settled) onStay(); }}
      actions={<>
        <Button className="is-start" disabled={!settled} onClick={onLeave}>Aufhören</Button>
        <Button autoFocus variant="contained" startIcon={<PlayArrowRounded />} onClick={onStay}>Weiterspielen</Button>
      </>}
    >
      <Typography color="text.secondary" fontWeight={600}>Oder möchtest du aufhören?</Typography>
    </ResponsiveDialog>
  );
}

/** Umschließt alle Spiele: Wer schon spielt und danebentippt oder zurückwischt, wird erst gefragt. */
export function GameExitGuard() {
  const { key } = useLocation();
  const inputs = useRef(0);
  useEffect(() => { inputs.current = 0; }, [key]);
  useEffect(() => {
    const count = () => { inputs.current += 1; };
    window.addEventListener('pointerdown', count, true);
    window.addEventListener('keydown', count, true);
    return () => {
      window.removeEventListener('pointerdown', count, true);
      window.removeEventListener('keydown', count, true);
    };
  }, []);

  // Der erste Tipp kann schon das Verlassen selbst sein, erst danach läuft ein Spiel.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => inputs.current > 1
    && !wantsToLeave(nextLocation.state)
    && leavesGame(currentLocation, nextLocation));

  return <>
    <Outlet />
    {blocker.state === 'blocked' && <ExitQuestion onStay={blocker.reset} onLeave={blocker.proceed} />}
  </>;
}
