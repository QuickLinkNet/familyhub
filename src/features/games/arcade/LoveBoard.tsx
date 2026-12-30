import type { CSSProperties } from 'react';
import { FavoriteRounded } from '@mui/icons-material';
import type { Columns, Couple } from './loveNumbers';
import type { LoveFlash } from './useLoveGame';

interface LoveBoardProps {
  values: readonly number[];
  columns: Columns;
  /** Spalten und Reihen des vollen Feldes. */
  width: number;
  height?: number;
  selected?: number | null;
  hint?: Couple | null;
  flash?: LoveFlash | null;
  /** Ohne Funktion ist das Feld nur ein Bild. */
  onPick?: (tile: number, keyboard: boolean) => void;
}

const at = (x: number, y: number) => ({ '--x': x, '--y': y }) as CSSProperties;

/** Zahlenfeld, in dem alles nach unten fällt. Jede Kachel bleibt dasselbe Element, darum rutscht sie sichtbar. */
export function LoveBoard({ values, columns, width, height = width, selected = null, hint = null, flash = null, onPick }: LoveBoardProps) {
  const places = new Map(columns.flatMap((column, x) => column.map((tile, y) => [tile, { x, y }] as const)));
  const [first, second] = flash?.gone ?? [];
  return <div className="number-sheet love-sheet" style={{ '--columns': width, '--rows': height } as CSSProperties}>
    <div className="love-board" role={onPick ? 'group' : undefined} aria-label={onPick ? 'Zahlenfeld' : undefined} aria-hidden={onPick ? undefined : true}>
      {values.map((value, tile) => {
        const place = places.get(tile);
        if (!place) return null;
        const face = <span className="number-tile" data-value={value} data-selected={selected === tile} data-hinted={Boolean(hint?.includes(tile))}
          data-error={Boolean(flash?.miss && flash.tiles.includes(tile))}><strong>{value}</strong></span>;
        const cell = { className: 'love-cell', style: at(place.x, place.y), 'data-tile': tile };
        return onPick
          ? <button key={tile} type="button" {...cell} aria-pressed={selected === tile} aria-label={`Zahl ${value}, Spalte ${place.x + 1}, Reihe ${place.y + 1} von unten`}
            onClick={event => onPick(tile, event.detail === 0)}>{face}</button>
          : <span key={tile} {...cell}>{face}</span>;
      })}
      {flash && first && second && <div className="love-gone" key={flash.mark} aria-hidden="true">
        {[first, second].map(({ value, x, y }) => <span key={`${x}-${y}`} className="love-cell" style={at(x, y)}><span className="number-tile" data-value={value}><strong>{value}</strong></span></span>)}
        <span className="love-cell love-spark" style={at((first.x + second.x) / 2, (first.y + second.y) / 2)}><FavoriteRounded /></span>
      </div>}
    </div>
  </div>;
}
