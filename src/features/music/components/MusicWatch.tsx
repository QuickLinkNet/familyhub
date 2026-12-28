import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useMediaSession } from '../player/useMediaSession';
import { musicPlayer } from '../player/useMusicPlayer';

/** Läuft auf jeder Seite mit: Beim Abmelden ist Ruhe, im Spiel macht die Musik Pause. */
export function MusicWatch() {
  const memberId = useCurrentUser().user?.id;
  const inGame = useLocation().pathname.startsWith('/games/');
  useMediaSession();
  useEffect(() => () => musicPlayer.stop(), [memberId]);
  useEffect(() => { if (inGame) musicPlayer.pause(); }, [inGame]);
  return null;
}
