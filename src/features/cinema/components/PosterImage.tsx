import { LiveTvRounded, MovieOutlined } from '@mui/icons-material';
import { useState } from 'react';
import { cinemaImageUrl } from '../api/cinemaApi';
import type { TitleKind } from '../types/cinema';

interface PosterImageProps {
  title: string;
  kind: TitleKind;
  /** Plakat oder, bei `wide`, das Szenenbild. */
  file: string | null;
  size?: 'small' | 'normal' | 'wide';
}

const sizes = { small: 'w92', normal: 'w342', wide: 'w1280' } as const;
const tones = 5;
const toneOf = (title: string) => Array.from(title).reduce((sum, char) => sum + char.charCodeAt(0), 0) % tones;

/** Plakat vom eigenen Server. Fehlt es, entsteht ein schlichtes mit dem Titel. Der Titel steht immer daneben, darum ohne Alternativtext. */
export function PosterImage({ title, kind, file, size = 'normal' }: PosterImageProps) {
  const [broken, setBroken] = useState<string | null>(null);
  if (file && broken !== file) return <img className="fh-poster" src={cinemaImageUrl(sizes[size], file)} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setBroken(file)} />;
  const Icon = kind === 'movie' ? MovieOutlined : LiveTvRounded;
  return <span className={`fh-poster is-drawn is-${size}`} data-tone={toneOf(title)} aria-hidden="true"><Icon />{size === 'normal' && <b>{title}</b>}</span>;
}
