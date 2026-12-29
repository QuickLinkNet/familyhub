import { LockRounded, PlayArrowRounded } from '@mui/icons-material';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface GameTileProps {
  to: string;
  title: string;
  description: string;
  /** Bild aus `public/game-art/` oder ein Zeichen. */
  image?: string;
  symbol?: string;
  /** Kurzer Hinweis darunter, etwa „Spielbereit“. */
  note?: string;
  /** Gesperrt: warum, für Vorlesehilfen. */
  locked?: string | false;
  action?: ReactNode;
}

/** Ein Spiel in der Spieleliste. Gesperrte Spiele sind zu sehen, aber nicht zu öffnen. */
export function GameTile({ to, title, description, image, symbol, note, locked = false, action = <PlayArrowRounded /> }: GameTileProps) {
  const contents = <>
    {image ? <img className="safari-library-art" src={`${import.meta.env.BASE_URL}game-art/${image}`} alt="" /> : <span className="safari-library-game-icon" aria-hidden="true">{symbol}</span>}
    <div><h3>{title}</h3><p>{description}</p>{note && <strong>{note}</strong>}</div>
    {locked ? <LockRounded /> : action}
  </>;
  return locked
    ? <div className="safari-library-game is-locked" aria-label={`${title}, ${locked}`}>{contents}</div>
    : <Link to={to} className="safari-library-game">{contents}</Link>;
}
