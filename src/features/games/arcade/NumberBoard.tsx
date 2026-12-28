import type { CSSProperties } from 'react';
import { TouchAppRounded } from '@mui/icons-material';
import type { NumberLink, Pair } from './numberMatch';

export interface NumberFlash {
  mark: number;
  cells: Pair;
  /** Fehlt bei einem falschen Paar. */
  hit?: { link: NumberLink; rows: number; gain: number };
}

/** Zuletzt verschwundene Reihen. Die Marke bleibt bis zum nächsten Mal, damit das Feld nicht mitten im Tippen neu entsteht. */
export interface NumberRise { mark: number; removedRows: readonly number[] }

interface NumberBoardProps {
  columns: number;
  cells: readonly number[];
  selected?: number | null;
  hint?: NumberLink | null;
  /** Zeigt die Hand, die das Paar vormacht. */
  gesture?: boolean;
  flash?: NumberFlash | null;
  rise?: NumberRise;
  /** Ab hier sind die Zahlen gerade neu dazugekommen. */
  freshFrom?: number;
  /** Zählpunkte für die Kleinen. */
  pips?: boolean;
  /** Ohne Funktion ist das Feld nur ein Bild. */
  onPick?: (cell: number, keyboard: boolean) => void;
}

/** Mittelpunkte in Feldbreiten. Am Reihenende läuft der Funke rechts hinaus und links wieder herein. */
function rays({ from, to, wrap }: NumberLink, columns: number) {
  const center = (cell: number) => [cell % columns + .5, Math.floor(cell / columns) + .5] as const;
  const [x1, y1] = center(from);
  const [x2, y2] = center(to);
  return wrap ? [[x1, y1, columns, y1], [0, y2, x2, y2]] : [[x1, y1, x2, y2]];
}

function NumberBeam({ link, columns, rows, className, gain }: { link: NumberLink; columns: number; rows: number; className: string; gain?: number }) {
  const lines = rays(link, columns);
  const [, , x, y] = lines[lines.length - 1];
  return <svg className={`number-beam ${className}`} viewBox={`0 0 ${columns} ${rows}`} style={{ aspectRatio: `${columns} / ${rows}` }} aria-hidden="true">
    {lines.map(([x1, y1, x2, y2]) => <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />)}
    {gain && <text x={Math.min(Math.max(x, .7), columns - .7)} y={Math.max(y, .7)}>+{gain}</text>}
  </svg>;
}

function NumberHand({ link, columns, rows }: { link: NumberLink; columns: number; rows: number }) {
  const place = (cell: number) => [`${(cell % columns + .5) * 100 / columns}%`, `${(Math.floor(cell / columns) + .5) * 100 / rows}%`];
  const [x, y] = place(link.from);
  const [toX, toY] = place(link.to);
  return <span className="number-gesture" aria-hidden="true" style={{
    '--gesture-x': x, '--gesture-y': y, '--gesture-end-x': toX, '--gesture-end-y': toY
  } as CSSProperties}><TouchAppRounded /></span>;
}

/** So viele Reihen rutscht eine Reihe nach oben, wenn darüber leere verschwinden. */
function riseOf(row: number, removedRows: readonly number[]) {
  let before = row;
  for (const removed of removedRows) if (removed <= before) before++;
  return before - row;
}

export function NumberBoard({ columns, cells, selected = null, hint = null, gesture = false, flash = null, rise, freshFrom = Infinity, pips = false, onPick }: NumberBoardProps) {
  const rows = Math.ceil(cells.length / columns);
  return <div className="number-sheet" style={{ '--columns': columns } as CSSProperties}>
    <div className="number-board" key={`feld-${rise?.mark ?? 0}`} role={onPick ? 'group' : undefined} aria-label={onPick ? 'Zahlenfeld' : undefined}
      aria-hidden={onPick ? undefined : true}>
      {cells.map((value, cell) => {
        const row = Math.floor(cell / columns);
        const steps = rise ? riseOf(row, rise.removedRows) : 0;
        const style = steps ? { '--rise': steps } as CSSProperties : undefined;
        if (value < 0) return <span key={cell} className="number-ghost" data-rise={steps > 0} style={style} aria-hidden="true">{-value}</span>;
        const state = {
          className: 'number-tile', style, 'data-cell': cell, 'data-value': value, 'data-rise': steps > 0, 'data-selected': selected === cell,
          'data-hinted': hint?.from === cell || hint?.to === cell, 'data-fresh': cell >= freshFrom,
          'data-error': Boolean(flash && !flash.hit && flash.cells.includes(cell))
        };
        const face = <><strong>{value}</strong>{pips && <span className="number-pips" aria-hidden="true">{Array.from({ length: value }, (_, pip) => <i key={pip} />)}</span>}</>;
        return onPick
          ? <button key={cell} type="button" {...state} aria-pressed={selected === cell}
            aria-label={`Zahl ${value}, Reihe ${row + 1}, Feld ${cell % columns + 1}`} onClick={event => onPick(cell, event.detail === 0)}>{face}</button>
          : <span key={cell} {...state}>{face}</span>;
      })}
      {hint && gesture && <NumberHand key={`${hint.from}-${hint.to}`} link={hint} columns={columns} rows={rows} />}
    </div>
    {hint && <NumberBeam link={hint} columns={columns} rows={rows} className="is-hint" />}
    {flash?.hit && <NumberBeam key={`funke-${flash.mark}`} link={flash.hit.link} columns={columns} rows={flash.hit.rows} gain={flash.hit.gain} className="is-hit" />}
  </div>;
}
