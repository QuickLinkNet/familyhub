import { PauseRounded, PlayArrowRounded, RepeatOneRounded, SkipNextRounded, SkipPreviousRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { musicPlayer, useMusicPlayer } from '../player/useMusicPlayer';
import type { PlayerSong } from '../player/musicPlayer';
import { SongCover } from './SongCover';
import { SongProgress } from './SongProgress';

/** Der Plattenspieler: Bild auf der Platte, Titel, Stelle im Lied und drei große Tasten. */
export function RecordPlayer({ songs }: { songs: readonly PlayerSong[] }) {
  const { current, playing, position, length, repeat, failed } = useMusicPlayer();
  const song = current ?? songs[0];
  if (!song) return null;
  const toggle = () => { if (current) musicPlayer.toggle(); else musicPlayer.play(songs, song.id); };
  return (
    <section className={`fh-record${playing ? ' is-playing' : ''}`} aria-label="Plattenspieler">
      <div className="fh-record-deck" aria-hidden="true">
        <div className="fh-record-disc"><SongCover key={song.id} song={song} /></div>
        <i className="fh-record-arm" />
      </div>
      <h2>{song.title}</h2>
      {failed && <p className="fh-record-failed" role="alert">Das Lied lässt sich gerade nicht abspielen. Tipp noch mal auf den großen Knopf.</p>}
      <SongProgress position={current ? position : 0} length={current ? length : song.duration ?? 0} />
      <div className="fh-record-keys">
        <ButtonBase aria-label="Voriges Lied" disabled={!current} onClick={musicPlayer.previous}><SkipPreviousRounded /></ButtonBase>
        <ButtonBase className="is-main" aria-label={playing ? 'Pause' : 'Abspielen'} onClick={toggle}>{playing ? <PauseRounded /> : <PlayArrowRounded />}</ButtonBase>
        <ButtonBase aria-label="Nächstes Lied" disabled={!current} onClick={musicPlayer.next}><SkipNextRounded /></ButtonBase>
      </div>
      <ButtonBase className={`fh-record-repeat${repeat ? ' is-on' : ''}`} aria-pressed={repeat} onClick={musicPlayer.toggleRepeat}><RepeatOneRounded /> Immer wieder</ButtonBase>
    </section>
  );
}
