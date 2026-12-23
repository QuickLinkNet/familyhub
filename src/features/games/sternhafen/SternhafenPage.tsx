import { useEffect, useRef, useState } from 'react';
import {
  ArrowBackRounded, CheckRounded, CloseRounded, GridViewRounded, LightbulbRounded,
  PlayArrowRounded, RestartAltRounded, RocketLaunchRounded, StarRounded, UndoRounded,
  VolumeOffRounded, VolumeUpRounded
} from '@mui/icons-material';
import { Dialog } from '@mui/material';
import { Link } from 'react-router-dom';
import { useBalloonAudio } from '../safari/balloons/useBalloonAudio';
import { DockBoard } from './DockBoard';
import { levelRecipes } from './levels';
import { applySlide, hasLaunched, parsePuzzle, solvePuzzle, validPositions, type Move } from './puzzle';
import './sternhafen.css';

const levels = levelRecipes.map(([, recipe]) => parsePuzzle(recipe));
const sectors = ['🌍', '🌙', '🪐', '☄️'];
const sectorSize = 15;
const sparks = ['✦', '✧', '✦', '✧', '✦'];

interface Save {
  index: number;
  history: readonly (readonly number[])[];
  solved: readonly number[];
}

function isLevel(index: unknown): index is number {
  return typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < levels.length;
}

function readSave(key: string): Save {
  const initial = { index: 0, history: [levels[0].start], solved: [] };
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!isLevel(stored?.index)) return initial;
    const puzzle = levels[stored.index];
    const history = Array.isArray(stored.history)
      ? stored.history.filter((position: unknown) => validPositions(puzzle, position)).slice(-160)
      : [];
    return {
      index: stored.index,
      history: history.length ? history : [puzzle.start],
      solved: Array.isArray(stored.solved) ? [...new Set<number>(stored.solved.filter(isLevel))] : []
    };
  } catch {
    return initial;
  }
}

export function SternhafenPage({ demo = false }: { demo?: boolean }) {
  const saveKey = demo ? 'familyhub-sternhafen-demo' : 'familyhub-sternhafen';
  const [save, setSave] = useState(() => readSave(saveKey));
  const [hint, setHint] = useState<Move | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [sector, setSector] = useState(0);
  const [boardVersion, setBoardVersion] = useState(0);
  const audio = useBalloonAudio('familyhub-sternhafen-effects');
  const nextButton = useRef<HTMLButtonElement>(null);
  const mapButton = useRef<HTMLButtonElement>(null);
  const focusNext = useRef(false);
  const { index, history, solved } = save;
  const puzzle = levels[index];
  const positions = history[history.length - 1];
  const completed = hasLaunched(puzzle, positions);
  const tutorial = index < 3 && !completed;
  const visibleHint = hint ?? (tutorial ? solvePuzzle(puzzle, positions)?.[0] ?? null : null);
  const finalLevel = index === levels.length - 1;
  const hintDirection = visibleHint && (puzzle.pieces[visibleHint.piece].axis === 'H'
    ? (visibleHint.to > positions[visibleHint.piece] ? 'rechts' : 'links')
    : (visibleHint.to > positions[visibleHint.piece] ? 'unten' : 'oben'));

  useEffect(() => {
    try { localStorage.setItem(saveKey, JSON.stringify(save)); } catch { /* The round can still be played. */ }
  }, [save, saveKey]);

  useEffect(() => {
    if (completed && focusNext.current) nextButton.current?.focus({ preventScroll: true });
    focusNext.current = false;
  }, [completed, index]);

  function chooseLevel(level: number) {
    setSave(current => ({ ...current, index: level, history: [levels[level].start] }));
    setHint(null);
    setBoardVersion(current => current + 1);
    setMapOpen(false);
  }

  function makeMove(move: Move) {
    if (completed) return;
    const next = applySlide(puzzle, positions, move);
    if (next === positions) return;
    const won = hasLaunched(puzzle, next);
    setSave(current => ({
      ...current,
      history: [...current.history.slice(-159), next],
      solved: won && !current.solved.includes(current.index) ? [...current.solved, current.index] : current.solved
    }));
    setHint(null);
    if (won) {
      focusNext.current = document.activeElement?.matches('.sh-piece:focus-visible') ?? false;
      audio.play('cheer');
    } else {
      audio.play('pop');
    }
  }

  function undo() {
    if (history.length < 2) return;
    setSave(current => ({ ...current, history: current.history.slice(0, -1) }));
    setHint(null);
  }

  function openMap() {
    setSector(Math.floor(index / sectorSize));
    setMapOpen(true);
  }

  function advance() {
    if (finalLevel) {
      mapButton.current?.focus({ preventScroll: true });
      openMap();
      return;
    }
    chooseLevel(index + 1);
    mapButton.current?.focus({ preventScroll: true });
  }

  return <div className="sh-world" data-sector={Math.floor(index / sectorSize)}>
    <div className="sh-planet" aria-hidden="true" />
    <div className="sh-comet" aria-hidden="true" />
    <section className="sh-stage" aria-labelledby="sh-title">
      <header className="sh-top">
        <Link className="sh-control" to={demo ? '/games/library-demo' : '/games'} aria-label="Zur Spieleübersicht" title="Zur Spieleübersicht"><ArrowBackRounded /></Link>
        <h1 id="sh-title"><RocketLaunchRounded aria-hidden="true" /> Sternhafen</h1>
        <button className="sh-control" type="button" aria-label="Soundeffekte" title={audio.enabled ? 'Ton ausschalten' : 'Ton einschalten'} aria-pressed={audio.enabled} onClick={audio.toggle}>
          {audio.enabled ? <VolumeUpRounded /> : <VolumeOffRounded />}
        </button>
      </header>

      <div className="sh-flight">
        <div className="sh-flight-header">
          <button ref={mapButton} className="sh-level" type="button" aria-label={`Level ${index + 1} von ${levels.length}. Level auswählen`} title="Level auswählen" onClick={openMap}>
            <GridViewRounded /><strong>{index + 1}</strong><span> / {levels.length}</span>
          </button>
          <div className="sh-badge" aria-label={`${solved.length} gelöst`}><StarRounded /> {solved.length}</div>
        </div>

        <div className="sh-boardpad">
          <DockBoard key={`${index}-${boardVersion}`} puzzle={puzzle} positions={positions} completed={completed}
            hint={visibleHint} teach={tutorial} onMove={makeMove} />
          {completed && <div className="sh-sparks" aria-hidden="true">{sparks.map((spark, i) => <span key={i}>{spark}</span>)}</div>}
        </div>

        <footer className="sh-actions">
          <button className="sh-control" type="button" aria-label="Zug zurück" title="Zug zurück" onClick={undo} disabled={history.length < 2}><UndoRounded /></button>
          <button className="sh-control" type="button" aria-label="Level neu starten" title="Level neu starten" onClick={() => chooseLevel(index)} disabled={history.length < 2}><RestartAltRounded /></button>
          {completed
            ? <button ref={nextButton} className="sh-next" type="button" aria-label={finalLevel ? 'Level auswählen' : `Weiter zu Level ${index + 2}`} onClick={advance}>{finalLevel ? <GridViewRounded /> : <><PlayArrowRounded />{index + 2}</>}</button>
            : <button className="sh-control sh-hint" type="button" aria-label="Tipp anzeigen" title="Tipp anzeigen" onClick={() => setHint(solvePuzzle(puzzle, positions)?.[0] ?? null)}><LightbulbRounded /></button>}
        </footer>
        <span className="sh-sr" role="status">{completed ? `Level ${index + 1} geschafft!` : visibleHint ? `Tipp: ${visibleHint.piece === 0 ? 'Sternrakete' : `Kapsel ${visibleHint.piece}`} ${Math.abs(visibleHint.to - positions[visibleHint.piece])} Feld(er) nach ${hintDirection} schieben.` : ''}</span>
      </div>
    </section>

    <Dialog open={mapOpen} onClose={() => setMapOpen(false)} aria-labelledby="sh-map-title" fullWidth maxWidth="xs" slotProps={{ paper: { className: 'sh-map' } }}>
      <div className="sh-map-header">
        <h2 id="sh-map-title"><GridViewRounded /><span className="sh-sr">Level auswählen</span></h2>
        <button className="sh-control" type="button" aria-label="Levelübersicht schließen" onClick={() => setMapOpen(false)}><CloseRounded /></button>
      </div>
      <div className="sh-sectors" role="group" aria-label="Sektoren">
        {sectors.map((symbol, i) => <button key={symbol} type="button" aria-pressed={sector === i} aria-label={`Level ${i * sectorSize + 1} bis ${(i + 1) * sectorSize}`} onClick={() => setSector(i)}>
          <span aria-hidden="true">{symbol}</span><small>{i * sectorSize + 1}–{(i + 1) * sectorSize}</small>
        </button>)}
      </div>
      <div className="sh-map-grid">
        {Array.from({ length: sectorSize }, (_, i) => {
          const level = sector * sectorSize + i;
          const cleared = solved.includes(level);
          return <button key={level} type="button" aria-current={level === index ? 'step' : undefined}
            aria-label={`Level ${level + 1}${cleared ? ', gelöst' : ''}`}
            onClick={() => level === index ? setMapOpen(false) : chooseLevel(level)}>
            {level + 1}{cleared && <CheckRounded />}
          </button>;
        })}
      </div>
    </Dialog>
  </div>;
}
