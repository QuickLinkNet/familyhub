import type { CSSProperties } from 'react';
import { ConfettiBurst } from '../../../components/atoms/ConfettiBurst';
import { paletteAccent } from '../../../theme/paletteAccent';
import type { BoardKid } from '../types/board';
import type { MagnetState } from '../utils/boardCells';
import { MagnetIcon } from './MagnetIcon';

interface MagnetProps {
  kid: Pick<BoardKid, 'color' | 'magnet'>;
  state?: MagnetState;
  size?: 'small' | 'normal' | 'large';
  /** Leicht schief, wie von Hand gesetzt. */
  tilt?: number;
  /** Gerade gesetzt: fällt auf die Tafel, mit kleinem Funkenkranz. */
  fresh?: boolean;
}

/** Magnet eines Kindes: eigene Form in der eigenen Farbe. Reine Zierde, Namen und Zustand nennt der Knopf darum. */
export function Magnet({ kid, state = 'set', size = 'normal', tilt = 0, fresh = false }: MagnetProps) {
  return (
    <span className={`fh-magnet is-${state} is-${size}${fresh ? ' is-fresh' : ''}`} style={{ ...paletteAccent(kid.color).css, '--tilt': `${tilt}deg` } as CSSProperties} aria-hidden="true">
      <span className="fh-magnet-face"><MagnetIcon shape={kid.magnet} /></span>
      {fresh && <ConfettiBurst />}
    </span>
  );
}
