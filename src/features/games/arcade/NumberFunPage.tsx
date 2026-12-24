import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowForwardRounded, AutoAwesomeRounded, LightbulbRounded, MapRounded, RestartAltRounded, StarRounded, UndoRounded } from '@mui/icons-material';
import { ArcadeMap, ArcadeShell, readArcadeSave, saveArcadeProgress } from './ArcadeShell';
import { canMatch, findNumberHint, numberLevel, numberLevelCount, removePair, type Pair } from './numberPuzzle';

const stages = Array.from({ length: numberLevelCount }, (_, index) => numberLevel(index));

export function NumberFunPage({ demo = false }: { demo?: boolean }) {
  const key = demo ? 'familyhub-number-fun-demo' : 'familyhub-number-fun';
  const [progress, setProgress] = useState(() => readArcadeSave(key, numberLevelCount));
  const { index, solved, team } = progress;
  const puzzle = stages[index];
  const [history, setHistory] = useState<readonly (readonly number[])[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [flash, setFlash] = useState<{ pair: Pair; valid: boolean; mark: number } | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef<number | null>(null);
  const drag = useRef<{ id: number; from: number; x: number; y: number } | null>(null);
  const cells = history.at(-1) ?? puzzle.cells;
  const remaining = cells.filter(Boolean).length / 2;
  const hint = useMemo(() => help || (index <= 1 && history.length === 0) ? findNumberHint(puzzle, cells) : null,
    [help, index, history.length, puzzle, cells]);
  const ended = remaining === 0;
  const rows = cells.length / puzzle.columns;

  useEffect(() => saveArcadeProgress(key, progress), [key, progress]);
  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 420);
    return () => window.clearTimeout(timer);
  }, [flash]);
  useEffect(() => {
    if (restoreFocus.current === null) return;
    if (ended) nextButton.current?.focus();
    else board.current?.querySelector<HTMLButtonElement>(`[data-tile="${restoreFocus.current}"]`)?.focus();
    restoreFocus.current = null;
  }, [cells, ended]);

  function choose(level: number) {
    if (level !== index) {
      setProgress(current => ({ ...current, index: level }));
      restart();
    }
    setMapOpen(false);
  }

  function restart() {
    setHistory([]);
    setSelected(null);
    setFlash(null);
    setHelp(false);
  }

  function tryPair(from: number, to: number, keyboard = false) {
    const pair = [from, to] as const;
    const valid = canMatch(puzzle, cells, from, to);
    setFlash(previous => ({ pair, valid, mark: (previous?.mark ?? 0) + 1 }));
    setSelected(null);
    if (!valid) return;
    const next = removePair(cells, pair);
    setHistory(previous => [...previous, next]);
    setHelp(false);
    if (keyboard) restoreFocus.current = next.findIndex(Boolean);
    if (!next.some(Boolean)) setProgress(current => ({
      ...current, solved: current.solved.includes(index) ? current.solved : [...current.solved, index]
    }));
  }

  function pick(tile: number, keyboard = false) {
    if (!cells[tile]) return;
    if (selected === null) setSelected(tile);
    else if (selected === tile) setSelected(null);
    else tryPair(selected, tile, keyboard);
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || drag.current || !(event.target instanceof Element)) return;
    const target = event.target.closest<HTMLButtonElement>('[data-tile]');
    if (!target) return;
    drag.current = { id: event.pointerId, from: Number(target.dataset.tile), x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    drag.current = null;
    if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 10) {
      pick(gesture.from);
      return;
    }
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLButtonElement>('[data-tile]');
    if (target && event.currentTarget.contains(target) && Number(target.dataset.tile) !== gesture.from) tryPair(gesture.from, Number(target.dataset.tile));
  }

  const beam = flash?.valid && flash.pair.map(cell => [(cell % puzzle.columns + .5) * 100 / puzzle.columns, (Math.floor(cell / puzzle.columns) + .5) * 100 / rows]);

  return <ArcadeShell game="numbers" demo={demo} title="Zahlenfunken" symbol="✦" team={team}
    toggleTeam={() => setProgress(current => ({ ...current, team: !team }))}>
    <div className="arc-console number-console">
      <div className="arc-stats">
        <span className="arc-tag" aria-label={`Level ${index + 1} von ${numberLevelCount}`}>{index + 1}<small> / {numberLevelCount}</small></span>
        <span className="arc-rule" aria-label={puzzle.tens ? 'Gleiche Zahlen oder zusammen zehn' : 'Gleiche Zahlen verbinden'}>
          {puzzle.tens ? '3 + 7 = 10' : '2 = 2'}
        </span>
        <span className="arc-tag" aria-label={`${remaining} Paare übrig`}><AutoAwesomeRounded /> {remaining}</span>
      </div>
      {team && <div className="arc-team" aria-label={`Person ${history.length % 2 + 1} ist dran`}>
        <span data-active={history.length % 2 === 0}>● {Math.ceil(history.length / 2)}</span>
        <span data-active={history.length % 2 === 1}>◆ {Math.floor(history.length / 2)}</span>
      </div>}
      <div className="number-board" ref={board} role="group" aria-label="Zahlensteine"
        style={{ '--columns': puzzle.columns } as CSSProperties} onPointerDown={begin} onPointerUp={finish}
        onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
        {cells.map((value, cell) => value === 0
          ? <span key={cell} className="number-hole" aria-hidden="true" />
          : <button key={cell} type="button" className="number-tile" data-tile={cell} data-value={value}
            data-selected={selected === cell} data-hinted={hint?.includes(cell)} data-error={flash?.valid === false && flash.pair.includes(cell)}
            aria-label={`Zahl ${value}, Reihe ${Math.floor(cell / puzzle.columns) + 1}, Feld ${cell % puzzle.columns + 1}`}
            aria-pressed={selected === cell} onClick={event => { if (event.detail === 0) pick(cell, true); }}>
            <strong>{value}</strong>
            <span className="number-pips" aria-hidden="true">{Array.from({ length: value }, (_, pip) => <i key={pip} />)}</span>
          </button>)}
        {beam && <svg key={flash.mark} className="number-beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1={beam[0][0]} y1={beam[0][1]} x2={beam[1][0]} y2={beam[1][1]} />
        </svg>}
        {ended && <div className="arc-win">
          <StarRounded aria-hidden="true" />
          <button ref={nextButton} className="arc-primary" type="button"
            aria-label={index + 1 < numberLevelCount ? `Weiter zu Level ${index + 2}` : 'Levelkarte öffnen'}
            onClick={() => index + 1 < numberLevelCount ? choose(index + 1) : setMapOpen(true)}>
            {index + 1 < numberLevelCount ? <>{index + 2} <ArrowForwardRounded /></> : <MapRounded />}
          </button>
        </div>}
      </div>
      <div className="arc-controls">
        <button className="arc-icon" type="button" aria-label="Zug zurück" disabled={!history.length} data-nudge={help && !hint && !ended}
          onClick={() => { setHistory(old => old.slice(0, -1)); setHelp(false); setFlash(null); setSelected(null); }}><UndoRounded /></button>
        <button className="arc-icon" type="button" aria-label="Neu starten" disabled={!history.length} onClick={restart}><RestartAltRounded /></button>
        <button className="arc-icon" type="button" aria-label="Tipp anzeigen" disabled={ended} onClick={() => { setSelected(null); setHelp(true); }}><LightbulbRounded /></button>
        <button className="arc-primary" type="button" aria-haspopup="dialog" onClick={() => setMapOpen(true)}><MapRounded /> Levelkarte</button>
      </div>
      <span className="arc-sr" role="status">{ended ? `Level ${index + 1} geschafft!` : help && !hint ? 'Kein freies Paar. Nimm einen Zug zurück.' : flash?.valid === false ? 'Dieses Paar passt gerade nicht.' : `${remaining} Paare übrig`}</span>
    </div>
    <ArcadeMap open={mapOpen} onClose={() => setMapOpen(false)} index={index} total={numberLevelCount} solved={solved} onChoose={choose} />
  </ArcadeShell>;
}
