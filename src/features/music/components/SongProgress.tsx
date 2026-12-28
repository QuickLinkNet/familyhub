import { Slider } from '@mui/material';
import { useState } from 'react';
import { musicPlayer } from '../player/useMusicPlayer';
import { formatTime } from '../utils/songText';

/** Wo das Lied gerade ist. Ziehen springt erst beim Loslassen. */
export function SongProgress({ position, length }: { position: number; length: number }) {
  const [dragged, setDragged] = useState<number | null>(null);
  const shown = dragged ?? Math.min(position, length);
  return (
    <div className="fh-song-progress">
      <Slider
        aria-label="Stelle im Lied"
        disabled={length <= 0}
        min={0}
        max={Math.max(1, Math.floor(length))}
        value={Math.floor(shown)}
        valueLabelDisplay="off"
        getAriaValueText={formatTime}
        onChange={(_, value) => setDragged(value as number)}
        onChangeCommitted={(_, value) => { musicPlayer.seek(value as number); setDragged(null); }}
      />
      <span>{formatTime(shown)}</span><span>{length > 0 ? formatTime(length) : '–:––'}</span>
    </div>
  );
}
