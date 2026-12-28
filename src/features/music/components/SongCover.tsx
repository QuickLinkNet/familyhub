import { useState } from 'react';
import { songCoverUrl } from '../api/musicApi';
import type { PlayerSong } from '../player/musicPlayer';
import { songLook } from '../utils/songText';

/** Das Bild aus der Datei, sonst ein Instrument auf farbigem Grund. */
export function SongCover({ song }: { song: PlayerSong }) {
  const [broken, setBroken] = useState(false);
  const { tone, emoji } = songLook(song.id);
  return (
    <span className={`fh-song-cover is-tone-${tone}`} aria-hidden="true">
      {song.hasCover && !broken ? <img src={songCoverUrl(song.id)} alt="" loading="lazy" onError={() => setBroken(true)} /> : emoji}
    </span>
  );
}
