import { PauseRounded, PlayArrowRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { Link } from 'react-router-dom';
import { useSongs } from '../hooks/useSongs';
import { musicPlayer, useMusicPlayer } from '../player/useMusicPlayer';
import { SongCover } from './SongCover';

/** „Meine Musik“ auf der Startseite: ein Tipp, und es spielt. Ohne Lieder bleibt die Karte weg. */
export function KidMusicCard() {
  const songs = useSongs().data ?? [];
  const { current, playing } = useMusicPlayer();
  const song = current ?? songs[0];
  if (!song) return null;
  return (
    <section className="fh-glass fh-kid-music" aria-label="Meine Musik">
      <Link to="/music">
        <SongCover key={song.id} song={song} />
        <span><span className="fh-kid-eyebrow">Meine Musik</span><strong>{song.title}</strong></span>
      </Link>
      <IconButton className="fh-play-key" aria-label={playing ? 'Pause' : `${song.title} abspielen`} onClick={() => (current ? musicPlayer.toggle() : musicPlayer.play(songs, song.id))}>{playing ? <PauseRounded /> : <PlayArrowRounded />}</IconButton>
    </section>
  );
}
