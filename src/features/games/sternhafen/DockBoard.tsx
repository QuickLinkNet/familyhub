import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { StarRounded, TouchAppRounded } from '@mui/icons-material';
import { slideRange, type Exit, type Move, type Puzzle } from './puzzle';

interface Drag {
  pointer: number;
  piece: number;
  origin: number;
  start: number;
  cell: number;
  minimum: number;
  maximum: number;
}

const shipNames = ['türkis', 'violett', 'koralle', 'blau', 'grün', 'orange'];
const directionNames: Record<Exit, string> = { E: 'rechts', S: 'unten', W: 'links', N: 'oben' };

function box(size: number, x: number, y: number, width: number, height: number) {
  return {
    left: `${100 * x / size}%`, top: `${100 * y / size}%`,
    width: `${100 * width / size}%`, height: `${100 * height / size}%`
  };
}

export function DockBoard({ puzzle, positions, completed, hint, teach, onMove }: {
  puzzle: Puzzle; positions: readonly number[]; completed: boolean;
  hint: Move | null; teach: boolean; onMove: (move: Move) => void;
}) {
  const field = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [offset, setOffset] = useState<{ piece: number; position: number } | null>(null);
  const size = puzzle.size;
  const rocket = puzzle.pieces[0];
  const gateHorizontal = rocket.axis === 'H';

  useEffect(() => {
    drag.current = null;
    setOffset(null);
  }, [positions]);

  function coordinate(event: PointerEvent<HTMLButtonElement>, piece: number) {
    return puzzle.pieces[piece].axis === 'H' ? event.clientX : event.clientY;
  }

  function begin(event: PointerEvent<HTMLButtonElement>, piece: number) {
    if (completed || drag.current || event.button !== 0 || !field.current) return;
    const cell = field.current.getBoundingClientRect().width / size;
    if (cell <= 0) return;
    const range = slideRange(puzzle, positions, piece);
    drag.current = {
      pointer: event.pointerId, piece, origin: positions[piece],
      start: coordinate(event, piece), cell, ...range
    };
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    setOffset({ piece, position: positions[piece] });
  }

  const travel = (event: PointerEvent<HTMLButtonElement>, current: Drag) => {
    const cells = (coordinate(event, current.piece) - current.start) / current.cell;
    return Math.max(current.minimum, Math.min(current.maximum, current.origin + cells));
  };

  function move(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    setOffset({ piece: current.piece, position: travel(event, current) });
  }

  function end(event: PointerEvent<HTMLButtonElement>, commit: boolean) {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    drag.current = null;
    setOffset(null);
    if (commit) onMove({ piece: current.piece, to: Math.round(travel(event, current)) });
  }

  function key(event: KeyboardEvent<HTMLButtonElement>, piece: number) {
    if (completed || drag.current) return;
    const horizontal = puzzle.pieces[piece].axis === 'H';
    const { minimum, maximum } = slideRange(puzzle, positions, piece);
    const before = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const after = horizontal ? 'ArrowRight' : 'ArrowDown';
    if (event.key !== before && event.key !== after) return;
    event.preventDefault();
    const sign = event.key === before ? -1 : 1;
    const to = event.shiftKey ? (sign < 0 ? minimum : maximum) : positions[piece] + sign;
    onMove({ piece, to });
  }

  const clue = hint && puzzle.pieces[hint.piece];
  const clueHorizontal = clue?.axis === 'H';
  return <div
    className="sh-field" ref={field} data-gate={puzzle.exit} data-done={completed}
    aria-label={`Spielfeld, Tor ${directionNames[puzzle.exit]}`} role="group"
    style={{ '--cell': `${100 / size}%` } as CSSProperties}
  >
    <span className="sh-gate" aria-hidden="true" style={{
      [gateHorizontal ? 'top' : 'left']: `${100 * (rocket.lane + .5) / size}%`
    }}><StarRounded /></span>
    <span className="sh-runway" aria-hidden="true" style={gateHorizontal
      ? box(size, 0, rocket.lane, size, 1)
      : box(size, rocket.lane, 0, 1, size)} />
    {puzzle.walls.map(cell => <span key={cell} className="sh-rock" aria-hidden="true"
      style={box(size, cell % size, Math.floor(cell / size), 1, 1)}><i /><i /><i /></span>)}
    {clue && hint && <span className="sh-clue" aria-hidden="true" style={box(size,
      clueHorizontal ? hint.to : clue.lane, clueHorizontal ? clue.lane : hint.to,
      clueHorizontal ? clue.length : 1, clueHorizontal ? 1 : clue.length
    )}>{clueHorizontal ? (hint.to > positions[hint.piece] ? '⟶' : '⟵') : (hint.to > positions[hint.piece] ? '↓' : '↑')}</span>}
    {puzzle.pieces.map((piece, index) => {
      const position = offset?.piece === index ? offset.position : positions[index];
      const horizontal = piece.axis === 'H';
      const color = (index - 1 + piece.lane) % shipNames.length;
      const description = index === 0 ? 'Sternrakete' : `Kapsel ${index}, ${shipNames[color]}`;
      return <button key={index} type="button" className="sh-piece" data-rocket={index === 0} data-axis={piece.axis}
        data-color={color} data-dragging={offset?.piece === index}
        data-hinted={hint?.piece === index} disabled={completed}
        aria-label={`${description}, ${horizontal ? 'waagerecht' : 'senkrecht'}`}
        style={box(size, horizontal ? position : piece.lane, horizontal ? piece.lane : position,
          horizontal ? piece.length : 1, horizontal ? 1 : piece.length)}
        onPointerDown={event => begin(event, index)} onPointerMove={move}
        onPointerUp={event => end(event, true)} onPointerCancel={event => end(event, false)}
        onLostPointerCapture={event => end(event, false)} onKeyDown={event => key(event, index)}
      >
        <span className="sh-sled" aria-hidden="true">
          {index === 0 ? <><span className="sh-thrust" /><span className="sh-ship-nose" /><span className="sh-window"><StarRounded /></span></>
            : <><span className="sh-vent" /><span className="sh-cargo"><i /><i /><i /></span></>}
        </span>
      </button>;
    })}
    {teach && clue && hint && !offset && <span className="sh-guide" aria-hidden="true" style={{
      ...box(size, clueHorizontal ? positions[hint.piece] : clue.lane, clueHorizontal ? clue.lane : positions[hint.piece], 1, 1),
      '--guide-x': clueHorizontal ? `${100 * (hint.to - positions[hint.piece])}%` : '0%',
      '--guide-y': clueHorizontal ? '0%' : `${100 * (hint.to - positions[hint.piece])}%`
    } as CSSProperties}><TouchAppRounded /></span>}
  </div>;
}
