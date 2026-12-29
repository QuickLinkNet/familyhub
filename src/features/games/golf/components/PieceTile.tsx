import type { CSSProperties, ReactNode } from 'react';
import type { Piece } from '../golfer/wardrobe';

interface PieceTileProps {
  piece: Pick<Piece, 'name' | 'tones' | 'icon'>;
  pressed: boolean;
  /** Preis oder „Gehört dir“. */
  children: ReactNode;
  onTry: () => void;
}

/** Ein Stück im Regal: Antippen probiert es an. */
export function PieceTile({ piece: { name, tones, icon }, pressed, children, onTry }: PieceTileProps) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onTry}>
      <i aria-hidden="true" style={{ '--a': tones[0], '--b': tones[1] } as CSSProperties}>{icon}</i>
      <strong>{name}</strong>
      {children}
    </button>
  );
}
