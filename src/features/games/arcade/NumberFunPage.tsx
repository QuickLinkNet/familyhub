import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import {
  ArrowDownwardRounded, ArrowForwardRounded, ArrowUpwardRounded, AutoAwesomeRounded, EastRounded, HelpOutlineRounded, LightbulbRounded,
  MapRounded, RestartAltRounded, StarRounded, SwapHorizRounded, UndoRounded, WestRounded
} from '@mui/icons-material';
import { ArcadeMap, ArcadeShell, readArcadeSave, saveArcadeProgress } from './ArcadeShell';
import { NumberGesture, NumberGuide, NumberLantern, NumberPips, type NumberLesson, type NumberRay } from './NumberGuide';
import {
  canSlide, findNumberHint, lanternIsLit, numberLevel, numberLevelCount, numberStart, numberStep, numberWon,
  type NumberBoard, type NumberMove
} from './numberPuzzle';

const stages = Array.from({ length: numberLevelCount }, (_, index) => numberLevel(index));
const initialBoards = stages.map(numberStart);

function trail(move: NumberMove, columns: number, rows: number): NumberRay {
  const center = (cell: number) => [(cell % columns + .5) * 100 / columns, (Math.floor(cell / columns) + .5) * 100 / rows] as const;
  return [center(move.from), center(move.to)];
}

function slideArrow(from: number, to: number, columns: number) {
  if (to === from + columns) return ArrowDownwardRounded;
  if (to === from - columns) return ArrowUpwardRounded;
  return to > from ? EastRounded : WestRounded;
}

export function NumberFunPage({ demo = false }: { demo?: boolean }) {
  const key = demo ? 'familyhub-number-fun-demo' : 'familyhub-number-fun';
  const [progress, setProgress] = useState(() => readArcadeSave(key, numberLevelCount));
  const { index, solved, team } = progress;
  const puzzle = stages[index];
  const [history, setHistory] = useState<readonly NumberBoard[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [flash, setFlash] = useState<{ move: NumberMove; valid: boolean; mark: number } | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef<number | null>(null);
  const drag = useRef<{ id: number; from: number; x: number; y: number } | null>(null);
  const round = history.at(-1) ?? initialBoards[index];
  const { cells } = round;
  const remaining = cells.filter(Boolean).length / 2;
  const lit = puzzle.lanterns.filter(cell => lanternIsLit(round, cell)).length;
  const lanternProgress = puzzle.lanterns.length === 1
    ? (lit ? 'Die Laterne leuchtet' : 'Die Laterne ist aus')
    : `${lit} von ${puzzle.lanterns.length} Laternen leuchten`;
  const ended = numberWon(puzzle, round);
  const tutorial = !ended && (index === 0 || (index <= 2 && !history.length) ||
    (index === 3 && remaining === 2) || (index === 5 && !lit) || (index === 6 && !history.length));
  const hint = useMemo(() => help || tutorial ? findNumberHint(puzzle, round) : null, [help, tutorial, puzzle, round]);
  const needsUndo = !ended && (remaining === 0 || ((help || tutorial) && !hint));
  const rows = cells.length / puzzle.columns;
  const lightsOnHint = hint?.kind === 'pair' && numberStep(puzzle, round, hint).lit !== round.lit;
  const currentLesson: NumberLesson = hint?.kind === 'slide' || (index === 3 && !history.length) ? 'slide'
    : lightsOnHint || (puzzle.lanterns.length > lit && index !== 6) ? 'lantern'
    : puzzle.tens ? 'ten' : 'pair';
  const cue = needsUndo ? '↶ Versuch einen anderen Weg.'
    : hint?.kind === 'slide' ? 'Schieb den Stein auf den Pfeil.'
    : lightsOnHint ? 'Leite den Funken durch die Laterne.'
    : hint && cells[hint.from] !== cells[hint.to] ? `${cells[hint.from]} + ${cells[hint.to]} = 10`
    : hint ? 'Verbinde die beiden leuchtenden Steine.' : '';

  useEffect(() => saveArcadeProgress(key, progress), [key, progress]);
  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 420);
    return () => window.clearTimeout(timer);
  }, [flash]);
  useEffect(() => {
    if (restoreFocus.current === null) return;
    if (ended) nextButton.current?.focus();
    else if (restoreFocus.current < 0) undoButton.current?.focus();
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

  function tryMove(from: number, to: number, keyboard = false) {
    const move = { kind: cells[to] ? 'pair' : 'slide', from, to } as const;
    const next = numberStep(puzzle, round, move);
    const valid = next !== round;
    setFlash(previous => ({ move, valid, mark: (previous?.mark ?? 0) + 1 }));
    setSelected(null);
    if (!valid) return;
    setHistory(previous => [...previous, next]);
    setHelp(false);
    if (keyboard) restoreFocus.current = move.kind === 'slide' ? to : next.cells.findIndex(Boolean);
    if (numberWon(puzzle, next)) setProgress(current => ({
      ...current, solved: current.solved.includes(index) ? current.solved : [...current.solved, index]
    }));
  }

  function pick(tile: number, keyboard = false) {
    if (selected === null) {
      if (cells[tile]) setSelected(tile);
    } else if (selected === tile) setSelected(null);
    else tryMove(selected, tile, keyboard);
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || drag.current || !(event.target instanceof Element)) return;
    const target = event.target.closest<HTMLElement>('[data-cell]');
    if (!target) return;
    drag.current = { id: event.pointerId, from: Number(target.dataset.cell), x: event.clientX, y: event.clientY };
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
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-cell]');
    const to = Number(target?.dataset.cell);
    if (target && event.currentTarget.contains(target) && cells[gesture.from] && to !== gesture.from) tryMove(gesture.from, to);
  }

  const beam = flash?.valid && trail(flash.move, puzzle.columns, rows);
  const hintPath = hint && trail(hint, puzzle.columns, rows);

  return <ArcadeShell game="numbers" demo={demo} title="Zahlenfunken" symbol="✦" team={team}
    toggleTeam={() => setProgress(current => ({ ...current, team: !team }))}>
    <div className="arc-console number-console">
      <div className="arc-stats">
        <span className="arc-tag" aria-label={`Level ${index + 1} von ${numberLevelCount}`}>{index + 1}<small> / {numberLevelCount}</small></span>
        <button className="arc-primary number-help-open" type="button" aria-haspopup="dialog" onClick={() => setGuideOpen(true)}>
          <HelpOutlineRounded aria-hidden="true" /> So geht’s
        </button>
        <span className="arc-tag" aria-label={`${remaining} Paare übrig`}><AutoAwesomeRounded /> {remaining}</span>
      </div>
      {(puzzle.slides > 0 || puzzle.lanterns.length > 0 || puzzle.tens) && <div className="number-objectives">
        {puzzle.tens && <span className="arc-tag number-ten-rule" aria-label="Gleiche Zahlen oder zusammen zehn">3 + 7 = 10</span>}
        {puzzle.slides > 0 && <span className="arc-tag" aria-label={round.slides === 1 ? '1 Schub übrig' : `${round.slides} Schübe übrig`} title="Einen Stein auf ein freies Nachbarfeld schieben">
          <SwapHorizRounded /> {round.slides}
        </span>}
        {puzzle.lanterns.length > 0 && <span className="arc-tag" aria-label={lanternProgress} title="Ein Funke muss durch jede Laterne laufen">
          <NumberLantern lit={lit === puzzle.lanterns.length} /> {lit} / {puzzle.lanterns.length}
        </span>}
      </div>}
      {team && <div className="arc-team" aria-label={`Person ${history.length % 2 + 1} ist dran`}>
        <span data-active={history.length % 2 === 0}>● {Math.ceil(history.length / 2)}</span>
        <span data-active={history.length % 2 === 1}>◆ {Math.floor(history.length / 2)}</span>
      </div>}
      <div className="number-board" ref={board} role="group" aria-label="Zahlensteine"
        style={{ '--columns': puzzle.columns } as CSSProperties} onPointerDown={begin} onPointerUp={finish}
        onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
        {cells.map((value, cell) => {
          const lantern = puzzle.lanterns.includes(cell);
          const light = lantern && <NumberLantern lit={lanternIsLit(round, cell)} />;
          const where = `Reihe ${Math.floor(cell / puzzle.columns) + 1}, Feld ${cell % puzzle.columns + 1}`;
          const lampLabel = lantern ? (lanternIsLit(round, cell) ? ', Laterne leuchtet' : ', Laterne aus') : '';
          const highlighted = hint?.from === cell || hint?.to === cell;
          if (!value) {
            const hinted = hint?.kind === 'slide' && hint.to === cell;
            const target = selected !== null && canSlide(puzzle, round, selected, cell);
            const from = hinted ? hint.from : target ? selected : null;
            const Arrow = from === null ? null : slideArrow(from, cell, puzzle.columns);
            const content = <>{light}{Arrow && <Arrow className="number-slide-arrow" aria-hidden="true" />}</>;
            return target
              ? <button key={cell} type="button" className="number-hole" data-cell={cell} data-hinted={hinted}
                aria-label={`Hierhin schieben, ${where}${lampLabel}`} onClick={event => { if (event.detail === 0) pick(cell, true); }}>{content}</button>
              : <span key={cell} className="number-hole" data-cell={cell} data-hinted={hinted}
                role={lantern ? 'img' : undefined} aria-label={lantern ? `${where}${lampLabel}` : undefined}>{content}</span>;
          }
          return <button key={cell} type="button" className="number-tile" data-cell={cell} data-tile={cell} data-value={value}
            data-selected={selected === cell} data-hinted={highlighted}
            data-error={flash?.valid === false && (flash.move.from === cell || flash.move.to === cell)}
            aria-label={`Zahl ${value}, ${where}${lampLabel}`}
            aria-pressed={selected === cell} onClick={event => { if (event.detail === 0) pick(cell, true); }}>
            <strong>{value}</strong>
            <NumberPips value={value} />
            {light}
          </button>;
        })}
        {hintPath && hint.kind === 'pair' && <svg className="number-beam number-hint-beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1={hintPath[0][0]} y1={hintPath[0][1]} x2={hintPath[1][0]} y2={hintPath[1][1]} />
        </svg>}
        {hintPath && selected === null && !flash?.valid && !mapOpen && !guideOpen && <NumberGesture
          key={`${index}-${hint.from}-${hint.to}`} path={hintPath} />}
        {beam && <svg key={flash.mark} className="number-beam" data-slide={flash.move.kind === 'slide'} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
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
      {cue && <p className="number-cue" aria-hidden="true">{cue}</p>}
      <div className="arc-controls">
        <button ref={undoButton} className="arc-icon" type="button" aria-label="Zug zurück" disabled={!history.length} data-nudge={needsUndo}
          onClick={() => { setHistory(old => old.slice(0, -1)); setHelp(false); setFlash(null); setSelected(null); }}><UndoRounded /></button>
        <button className="arc-icon" type="button" aria-label="Neu starten" disabled={!history.length} onClick={restart}><RestartAltRounded /></button>
        <button className="arc-icon" type="button" aria-label="Tipp anzeigen" disabled={ended} onClick={() => { setSelected(null); setHelp(true); }}><LightbulbRounded /></button>
        <button className="arc-primary" type="button" aria-haspopup="dialog" onClick={() => setMapOpen(true)}><MapRounded /> Levelkarte</button>
      </div>
      <span className="arc-sr" role="status">{ended ? `Level ${index + 1} geschafft!`
        : needsUndo ? 'Nimm einen Zug zurück, um einen anderen Weg zu versuchen.'
        : flash?.valid === false ? 'Dieser Zug geht gerade nicht.'
        : cue ? cue
        : `${remaining} Paare übrig.${puzzle.lanterns.length ? ` ${lanternProgress}.` : ''}`}</span>
    </div>
    {guideOpen && <NumberGuide initial={currentLesson} onClose={() => setGuideOpen(false)} />}
    <ArcadeMap open={mapOpen} onClose={() => setMapOpen(false)} index={index} total={numberLevelCount} solved={solved} onChoose={choose} />
  </ArcadeShell>;
}
