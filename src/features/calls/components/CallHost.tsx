import { lazy, Suspense, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { usePolling } from '../../../hooks/usePolling';
import { useScreenWakeLock } from '../../../hooks/useScreenWakeLock';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { musicPlayer } from '../../music/player/useMusicPlayer';
import type { CallPhase } from '../engine/callCenter';
import { callCenter, useCallState } from '../hooks/useCallCenter';
import { answerFor } from '../utils/appShell';
import { clearCallNotice } from '../utils/callNotice';

const CallScreen = lazy(() => import('./CallScreen').then(module => ({ default: module.CallScreen })));

/** So oft schaut die App nach, ob es klingelt. Das schont Akku und Server. */
const watchMs = 4000;
const takt: Record<CallPhase, number> = { idle: watchMs, over: watchMs, opening: 1000, ringing: 1000, incoming: 1500, answering: 1500, connecting: 700, talking: 3000 };

/** Wacht auf jeder Seite über Anrufe und legt das Gespräch darüber. Es läuft weiter, wenn man blättert. */
export function CallHost() {
  const { user } = useCurrentUser();
  const { phase, isShaky } = useCallState();
  const userId = user?.id;
  const isFree = phase === 'idle' || phase === 'over';
  usePolling(isFree ? callCenter.watch : callCenter.sync, isShaky ? takt.connecting : takt[phase], Boolean(userId));
  useScreenWakeLock(!isFree);
  useEffect(() => { if (!isFree) musicPlayer.pause(); }, [isFree]);
  // Sobald es hier weitergeht, ist die Nachricht „… ruft an“ erledigt.
  const isSettled = phase === 'connecting' || phase === 'idle';
  useEffect(() => { if (isSettled) void clearCallNotice().catch(() => undefined); }, [isSettled]);
  useEffect(() => { window.familyhubAnswer = answerFor(callCenter); return () => { delete window.familyhubAnswer; }; }, []);
  // Wer sich abmeldet, das Profil wechselt oder die App schließt, legt auf.
  useEffect(() => {
    window.addEventListener('pagehide', callCenter.hangUp);
    return () => { window.removeEventListener('pagehide', callCenter.hangUp); callCenter.hangUp(); callCenter.dismiss(); };
  }, [userId]);
  return <><Outlet />{phase !== 'idle' && <Suspense fallback={null}><CallScreen /></Suspense>}</>;
}
