import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowDownwardRounded, ArrowUpwardRounded, EastRounded, StarRounded, TouchAppRounded, WestRounded } from '@mui/icons-material';
import { slideRange, type Exit, type Move, type Puzzle } from './puzzle';
import './dockBoard.css';

interface Drag {
  pointer: number;
  piece: number;
  origin: number;
  start: number;
  across: number;
  cell: number;
  minimum: number;
  maximum: number;
}

const shipNames = ['mintgrün', 'violett', 'rosa', 'blau', 'gelbgrün', 'orange'];
const directionNames: Record<Exit, string> = { E: 'rechts', S: 'unten', W: 'links', N: 'oben' };
const artBase = `${import.meta.env.BASE_URL}games/sternhafen/`;

function box(size: number, x: number, y: number, width: number, height: number) {
  return {
    left: `${100 * x / size}%`, top: `${100 * y / size}%`,
    width: `${100 * width / size}%`, height: `${100 * height / size}%`
  };
}

export function DockBoard({ puzzle, positions, completed, hint, onMove }: {
  puzzle: Puzzle; positions: readonly number[]; completed: boolean;
  hint: Move | null; onMove: (move: Move) => void;
}) {
  const field = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [offset, setOffset] = useState<{ piece: number; position: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [bump, setBump] = useState<{ piece: number; attempt: number } | null>(null);
  const size = puzzle.size;
  const rocket = puzzle.pieces[0];
  const gateHorizontal = rocket.axis === 'H';

  useEffect(() => {
    drag.current = null;
    setOffset(null);
    setSelected(null);
    setBump(null);
  }, [positions]);

  useEffect(() => {
    if (hint) setSelected(null);
  }, [hint]);

  function coordinates(event: PointerEvent<HTMLButtonElement>, piece: number) {
    return puzzle.pieces[piece].axis === 'H' ? [event.clientX, event.clientY] : [event.clientY, event.clientX];
  }

  function begin(event: PointerEvent<HTMLButtonElement>, piece: number) {
    if (completed || drag.current || event.button !== 0 || !field.current) return;
    const cell = field.current.getBoundingClientRect().width / size;
    if (cell <= 0) return;
    const range = slideRange(puzzle, positions, piece);
    const [start, across] = coordinates(event, piece);
    drag.current = {
      pointer: event.pointerId, piece, origin: positions[piece],
      start, across, cell, ...range
    };
    setBump(null);
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    setOffset({ piece, position: positions[piece] });
  }

  const travel = (event: PointerEvent<HTMLButtonElement>, current: Drag) => {
    const [along, across] = coordinates(event, current.piece);
    const distance = along - current.start;
    const crossDistance = Math.abs(across - current.across);
    const wrongAxis = crossDistance > 12 && crossDistance > Math.abs(distance) * 1.4;
    const cells = wrongAxis ? 0 : distance / current.cell;
    const position = Math.max(current.minimum, Math.min(current.maximum, current.origin + cells));
    return { position, tapped: Math.max(Math.abs(distance), crossDistance) < 8 };
  };

  function move(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    setOffset({ piece: current.piece, position: travel(event, current).position });
  }

  function end(event: PointerEvent<HTMLButtonElement>, commit: boolean) {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    drag.current = null;
    setOffset(null);
    if (!commit) return;
    const { piece, origin, minimum, maximum } = current;
    const { position, tapped } = travel(event, current);
    if (tapped) {
      selectPiece(piece);
      return;
    }
    const distance = position - origin;
    const steps = Math.abs(distance) >= .31 ? Math.sign(distance) * Math.max(1, Math.round(Math.abs(distance))) : 0;
    const to = Math.max(minimum, Math.min(maximum, origin + steps));
    setSelected(null);
    if (to !== origin) onMove({ piece, to });
    else showBump(piece);
  }

  function showBump(piece: number) {
    setBump(current => ({ piece, attempt: (current?.attempt ?? 0) + 1 }));
  }

  function selectPiece(piece: number) {
    const { minimum, maximum } = slideRange(puzzle, positions, piece);
    if (minimum === maximum) {
      setSelected(null);
      showBump(piece);
      return;
    }
    setSelected(current => current === piece ? null : piece);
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
    if (to < minimum || to > maximum || to === positions[piece]) showBump(piece);
    else onMove({ piece, to });
  }

  const clue = hint && puzzle.pieces[hint.piece];
  const clueHorizontal = clue?.axis === 'H';
  const active = offset?.piece ?? selected;
  const activePiece = active === null ? null : puzzle.pieces[active];
  const rail = active === null ? null : slideRange(puzzle, positions, active);
  const destinations = selected === null || !rail ? [] : Array.from(
    { length: rail.maximum - rail.minimum + 1 }, (_, step) => rail.minimum + step
  ).filter(destination => destination !== positions[selected]);
  return <div
    className="sh-field" ref={field} data-gate={puzzle.exit} data-done={completed}
    aria-label={`Spielfeld, Tor ${directionNames[puzzle.exit]}`} role="group"
    style={{ '--grid-size': size } as CSSProperties}
  >
    <div className="sh-cells" aria-hidden="true">
      {Array.from({ length: size * size }, (_, cell) => <span key={cell} />)}
    </div>
    <span className="sh-gate" aria-hidden="true" style={{
      [gateHorizontal ? 'top' : 'left']: `${100 * (rocket.lane + .5) / size}%`
    }}><StarRounded /></span>
    <span className="sh-runway" aria-hidden="true" style={gateHorizontal
      ? box(size, 0, rocket.lane, size, 1)
      : box(size, rocket.lane, 0, 1, size)} />
    {activePiece && rail && <span className="sh-rail" aria-hidden="true" style={activePiece.axis === 'H'
      ? box(size, rail.minimum, activePiece.lane, rail.maximum - rail.minimum + activePiece.length, 1)
      : box(size, activePiece.lane, rail.minimum, 1, rail.maximum - rail.minimum + activePiece.length)} />}
    {puzzle.walls.map(cell => <span key={cell} className="sh-rock" aria-hidden="true"
      style={box(size, cell % size, Math.floor(cell / size), 1, 1)}><i /><i /><i /></span>)}
    {clue && hint && <span className="sh-clue" aria-hidden="true" style={box(size,
      clueHorizontal ? hint.to : clue.lane, clueHorizontal ? clue.lane : hint.to,
      clueHorizontal ? clue.length : 1, clueHorizontal ? 1 : clue.length
    )}>{clueHorizontal ? (hint.to > positions[hint.piece] ? '⟶' : '⟵') : (hint.to > positions[hint.piece] ? '↓' : '↑')}</span>}
    {puzzle.pieces.map((piece, index) => {
      const position = offset?.piece === index ? offset.position : positions[index];
      const horizontal = piece.axis === 'H';
      const color = (index - 1) % shipNames.length;
      const description = index === 0 ? 'Sternrakete' : `Rover ${index}, ${shipNames[color]}`;
      return <button key={index} type="button" className="sh-piece" data-piece={index} data-rocket={index === 0} data-axis={piece.axis}
        data-color={color} data-dragging={offset?.piece === index}
        data-hinted={hint?.piece === index} data-selected={selected === index} disabled={completed}
        aria-label={`${description}, ${horizontal ? 'waagerecht' : 'senkrecht'}`}
        aria-keyshortcuts={horizontal ? 'ArrowLeft ArrowRight' : 'ArrowUp ArrowDown'}
        style={box(size, horizontal ? position : piece.lane, horizontal ? piece.lane : position,
          horizontal ? piece.length : 1, horizontal ? 1 : piece.length)}
        onPointerDown={event => begin(event, index)} onPointerMove={move}
        onPointerUp={event => end(event, true)} onPointerCancel={event => end(event, false)}
        onLostPointerCapture={event => end(event, false)} onKeyDown={event => key(event, index)}
        onClick={event => { if (event.detail === 0) selectPiece(index); }}
      >
        <span className="sh-sled" aria-hidden="true">
          <img alt="" draggable={false} src={artBase + (index === 0 ? 'star-rocket.webp' : 'workshop-rover.webp')} />
        </span>
        {bump?.piece === index && <span key={bump.attempt} className="sh-bump" aria-hidden="true" />}
      </button>;
    })}
    {!offset && selected !== null && activePiece && destinations.map(to => {
      const horizontal = activePiece.axis === 'H';
      const forward = to > positions[selected];
      const cell = forward ? to + activePiece.length - 1 : to;
      const Arrow = horizontal ? (forward ? EastRounded : WestRounded) : (forward ? ArrowDownwardRounded : ArrowUpwardRounded);
      const direction = horizontal ? (forward ? 'rechts' : 'links') : (forward ? 'unten' : 'oben');
      return <button key={to} className="sh-destination" type="button" style={horizontal
        ? box(size, cell, activePiece.lane, 1, 1)
        : box(size, activePiece.lane, cell, 1, 1)}
        aria-label={`${Math.abs(to - positions[selected])} Feld(er) nach ${direction} schieben`}
        onClick={event => {
          if (event.currentTarget.matches(':focus-visible')) {
            field.current?.querySelector<HTMLButtonElement>(`[data-piece="${selected}"]`)?.focus({ preventScroll: true });
          }
          onMove({ piece: selected, to });
        }}><Arrow aria-hidden="true" /></button>;
    })}
    {clue && hint && !offset && selected === null && <span className="sh-guide" aria-hidden="true" style={{
      ...box(size, clueHorizontal ? positions[hint.piece] : clue.lane, clueHorizontal ? clue.lane : positions[hint.piece], 1, 1),
      '--guide-x': clueHorizontal ? `${100 * (hint.to - positions[hint.piece])}%` : '0%',
      '--guide-y': clueHorizontal ? '0%' : `${100 * (hint.to - positions[hint.piece])}%`
    } as CSSProperties}><TouchAppRounded /></span>}
  </div>;
}
