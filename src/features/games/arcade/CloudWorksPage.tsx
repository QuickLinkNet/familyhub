import { useEffect, useReducer, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  ArrowBackRounded, ArrowForwardRounded, CloudDoneRounded, KeyboardDoubleArrowDownRounded, MapRounded, PauseRounded,
  PlayArrowRounded, RestartAltRounded, RotateRightRounded, StarRounded
} from '@mui/icons-material';
import { GameSaveGate } from '../progress/GameSaveGate';
import { useGameStore, type GameSave } from '../progress/useGameSave';
import { ArcadeMap, ArcadeShell, readArcadeSave } from './ArcadeShell';
import { cloudCells, cloudColumns, cloudLevel, cloudLevelCount, cloudRows, cloudStep, landing, pieceShape, type CloudAction, type CloudState } from './cloudPuzzle';

type Action = CloudAction | { level: number };
function reducer(state: CloudState, action: Action) {
  return typeof action === 'string' ? cloudStep(state, action) : cloudLevel(action.level);
}

const keyboardActions: Record<string, CloudAction> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'rotate', ArrowDown: 'tick', ' ': 'drop'
};

export function CloudWorksPage({ demo = false }: { demo?: boolean }) {
  return <GameSaveGate game="wolkenwerft" demo={demo}>{saved => <CloudWorksGame demo={demo} saved={saved} />}</GameSaveGate>;
}

function CloudWorksGame({ demo, saved }: { demo: boolean; saved: GameSave }) {
  const [progress, setProgress] = useState(() => readArcadeSave(saved.initial, cloudLevelCount));
  const { index, solved, team } = progress;
  const [state, dispatch] = useReducer(reducer, index, cloudLevel);
  const [running, setRunning] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [cleared, setCleared] = useState(false);
  const lastBridges = useRef(0);
  const nextButton = useRef<HTMLButtonElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number; slots: number; cell: number } | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const drawing = state.status === 'playing';

  useGameStore(saved, progress);
  useEffect(() => {
    if (!running || mapOpen || state.status !== 'playing') return;
    const timer = window.setInterval(() => dispatch('tick'), Math.max(580, 1860 - index * 64));
    return () => window.clearInterval(timer);
  }, [running, mapOpen, state.status, index]);
  useEffect(() => {
    if (team) setRunning(false);
  }, [state.turn, team]);
  useEffect(() => {
    const pauseOnHide = () => { if (document.hidden) setRunning(false); };
    document.addEventListener('visibilitychange', pauseOnHide);
    return () => document.removeEventListener('visibilitychange', pauseOnHide);
  }, []);
  useEffect(() => {
    if (state.bridges <= lastBridges.current) return;
    lastBridges.current = state.bridges;
    setCleared(true);
    const timer = window.setTimeout(() => setCleared(false), 350);
    return () => window.clearTimeout(timer);
  }, [state.bridges]);
  useEffect(() => {
    if (state.status !== 'won') return;
    setProgress(current => current.solved.includes(index) ? current : { ...current, solved: [...current.solved, index] });
    if (document.activeElement?.matches('.cloud-board:focus-visible')) nextButton.current?.focus();
  }, [state.status, index]);

  function choose(level: number) {
    if (level !== index) {
      setProgress(current => ({ ...current, index: level }));
      restart(level);
    }
    setMapOpen(false);
  }

  function restart(level = index) {
    lastBridges.current = 0;
    setCleared(false);
    setRunning(false);
    dispatch({ level });
  }

  function step(action: CloudAction) {
    if (!drawing) return;
    setRunning(true);
    dispatch(action);
  }

  function showMap() {
    setRunning(false);
    setMapOpen(true);
  }

  function keyMove(event: KeyboardEvent<HTMLDivElement>) {
    const action = keyboardActions[event.key];
    if (action && drawing) {
      event.preventDefault();
      step(action);
    }
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!drawing || event.button !== 0 || gesture.current || event.target !== event.currentTarget) return;
    const cell = event.currentTarget.getBoundingClientRect().width / cloudColumns;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, slots: 0, cell };
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    const distance = event.clientX - current.x;
    if (!current.slots && Math.abs(event.clientY - current.y) > Math.abs(distance)) return;
    const slots = Math.round(distance / current.cell);
    const direction = slots < current.slots ? 'left' : 'right';
    for (let change = 0; change < Math.min(cloudColumns, Math.abs(slots - current.slots)); change++) step(direction);
    current.slots = slots;
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    gesture.current = null;
    const vertical = event.clientY - current.y;
    const horizontal = Math.abs(event.clientX - current.x);
    if (!current.slots && vertical >= 25 && vertical > horizontal) step('drop');
    else if (!current.slots && Math.abs(vertical) < 10 && horizontal < 10) step('rotate');
  }

  const active = new Set(drawing ? cloudCells(state.piece).map(([x, y]) => y * cloudColumns + x) : []);
  const ghost = new Set(drawing ? cloudCells(landing(state)).map(([x, y]) => y * cloudColumns + x) : []);
  const upcoming = new Set(pieceShape(state.next).map(([x, y]) => y * 3 + x));

  return <ArcadeShell game="clouds" demo={demo} title="Wolkenwerft" symbol="☁" team={team}
    toggleTeam={() => setProgress(current => ({ ...current, team: !team }))}>
    <div className="arc-console cloud-console" data-team={team}>
      <div className="arc-stats">
        <span className="arc-tag" aria-label={`Level ${index + 1} von ${cloudLevelCount}`}>{index + 1}<small> / {cloudLevelCount}</small></span>
        <span className="arc-tag" aria-label={`${state.bridges} von ${state.goal} Brücken gebaut`}><CloudDoneRounded /> {state.bridges} / {state.goal}</span>
        <button className="arc-icon cloud-play" type="button" disabled={!drawing}
          aria-label={running ? 'Pause' : 'Starten'} onClick={() => setRunning(current => !current)}>
          {running ? <PauseRounded /> : <PlayArrowRounded />}
        </button>
      </div>
      <div className="cloud-machine">
        <div className="cloud-board" ref={board} tabIndex={0} role="group"
          aria-label="Wolkenbrett. Pfeiltasten zum Bewegen und Drehen, Leertaste zum Ablegen."
          data-cleared={cleared} onKeyDown={keyMove} onPointerDown={begin} onPointerMove={move}
          onPointerUp={finish} onPointerCancel={() => { gesture.current = null; }} onLostPointerCapture={() => { gesture.current = null; }}>
          {Array.from({ length: cloudRows * cloudColumns }, (_, cell) => <span key={cell} className="cloud-cell"
            data-block={active.has(cell) ? state.piece.shape + 1 : state.board[cell] || undefined}
            data-ghost={ghost.has(cell) && !active.has(cell)} aria-hidden="true" />)}
        </div>
        <div className="cloud-next" aria-label="Nächster Baustein" title="Nächster Baustein">
          <ArrowForwardRounded />
          <div className="cloud-next-cells" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => <span key={i} className="cloud-cell" data-block={upcoming.has(i) ? state.next + 1 : undefined} />)}
          </div>
        </div>
        {!drawing && <div className="arc-win">
          {state.status === 'won' ? <><StarRounded aria-hidden="true" />
            <button ref={nextButton} className="arc-primary" type="button"
              aria-label={index + 1 < cloudLevelCount ? `Weiter zu Level ${index + 2}` : 'Levelkarte öffnen'}
              onClick={() => index + 1 < cloudLevelCount ? choose(index + 1) : showMap()}>
              {index + 1 < cloudLevelCount ? <>{index + 2} <ArrowForwardRounded /></> : <MapRounded />}
            </button></> : <button className="arc-primary" type="button" aria-label="Nochmal spielen" onClick={() => restart()}><RestartAltRounded /></button>}
        </div>}
      </div>
      {team && <div className="arc-team" aria-label={`Person ${state.turn % 2 + 1} baut`}>
        <span data-active={state.turn % 2 === 0}>●</span><span data-active={state.turn % 2 === 1}>◆</span>
      </div>}
      <div className="arc-controls cloud-controls">
        <button className="arc-icon" type="button" aria-label="Nach links" disabled={!drawing} onClick={() => step('left')}><ArrowBackRounded /></button>
        <button className="arc-icon" type="button" aria-label="Drehen" disabled={!drawing} onClick={() => step('rotate')}><RotateRightRounded /></button>
        <button className="arc-icon" type="button" aria-label="Nach rechts" disabled={!drawing} onClick={() => step('right')}><ArrowForwardRounded /></button>
        <button className="arc-primary" type="button" aria-label="Sofort ablegen" disabled={!drawing} onClick={() => step('drop')}><KeyboardDoubleArrowDownRounded /></button>
      </div>
      <div className="arc-controls cloud-secondary">
        <button className="arc-icon" type="button" aria-label="Neu starten" onClick={() => restart()}><RestartAltRounded /></button>
        <button className="arc-icon arc-map-button" type="button" aria-haspopup="dialog" onClick={showMap}><MapRounded /> Levelkarte</button>
      </div>
      <span className="arc-sr" role="status">{state.status === 'won' ? `Level ${index + 1} geschafft!` : state.status === 'lost' ? 'Kein Platz mehr. Versuch es noch einmal.' : `${state.bridges} von ${state.goal} Brücken gebaut`}</span>
    </div>
    <ArcadeMap open={mapOpen} onClose={() => setMapOpen(false)} index={index} total={cloudLevelCount} solved={solved} onChoose={choose} />
  </ArcadeShell>;
}
