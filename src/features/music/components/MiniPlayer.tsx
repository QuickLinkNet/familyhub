import { CloseRounded, PauseRounded, PlayArrowRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { Link } from 'react-router-dom';
import { musicPlayer, useMusicPlayer } from '../player/useMusicPlayer';
import { SongCover } from './SongCover';

/** Kleine Leiste, solange ein Lied offen ist. Wo schon große Tasten stehen, bleibt sie weg. */
export function MiniPlayer({ currentPath, isKid }: { currentPath: string; isKid: boolean }) {
  const { current, playing, position, length } = useMusicPlayer();
  if (!current || currentPath === '/music' || (isKid && currentPath === '/')) return null;
  return (
    <aside className={`fh-mini-player${playing ? ' is-playing' : ''}`} aria-label="Musik">
      <Link to="/music" aria-label={`${current.title}, zur Musik`}><SongCover key={current.id} song={current} /><strong>{current.title}</strong></Link>
      <IconButton className="is-main" aria-label={playing ? 'Pause' : 'Weiterspielen'} onClick={musicPlayer.toggle}>{playing ? <PauseRounded /> : <PlayArrowRounded />}</IconButton>
      <IconButton aria-label="Musik ausmachen" onClick={musicPlayer.stop}><CloseRounded /></IconButton>
      <i aria-hidden="true" style={{ transform: `scaleX(${length > 0 ? Math.min(1, position / length) : 0})` }} />
    </aside>
  );
}
