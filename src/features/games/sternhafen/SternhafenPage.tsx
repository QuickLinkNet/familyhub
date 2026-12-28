import { useEffect, useRef, useState } from 'react';
import {
  ArrowBackRounded, ArrowForwardRounded, CloseRounded, LightbulbRounded, MapRounded,
  RestartAltRounded, StarRounded, UndoRounded, VolumeOffRounded, VolumeUpRounded
} from '@mui/icons-material';
import { Dialog } from '@mui/material';
import { Link } from 'react-router-dom';
import { GameSaveGate } from '../progress/GameSaveGate';
import { resumeLevel } from '../progress/gameKeeper';
import { useGameStore, type GameSave } from '../progress/useGameSave';
import { useBalloonAudio } from '../safari/balloons/useBalloonAudio';
import { DockBoard } from './DockBoard';
import { LevelTiles, sectors, sectorSize } from './LevelTiles';
import { levelRecipes } from './levels';
import { applySlide, hasLaunched, parsePuzzle, solvePuzzle, validPositions, type Move } from './puzzle';
import { readUsedTips, tipsLeft } from './tips';
import './sternhafen.css';

const levels = levelRecipes.map(([, recipe]) => parsePuzzle(recipe));
const sparks = ['✦', '✧', '✦', '✧', '✦'];
type History = readonly (readonly number[])[];

interface Save {
  index: number;
  histories: Record<number, History>;
  solved: readonly number[];
  /** Verbrauchte Tipps der laufenden Runde je Level. */
  usedTips: Record<number, number>;
}

function isLevel(index: unknown): index is number {
  return typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < levels.length;
}

/** Unbrauchbare Teile fallen einzeln weg, geschaffte Level bleiben immer. */
function readSave(initial: unknown): Save {
  const stored = initial as { index?: unknown; histories?: Record<number, unknown>; history?: unknown; solved?: unknown; usedTips?: unknown };
  const solved = Array.isArray(stored.solved) ? [...new Set<number>(stored.solved.filter(isLevel))] : [];
  const index = isLevel(stored.index) ? stored.index : 0;
  const histories: Record<number, History> = {};
  for (const [level, puzzle] of levels.entries()) {
    const entry = stored.histories?.[level] ?? (index === level ? stored.history : undefined);
    if (!Array.isArray(entry)) continue;
    const history = entry.filter((position: unknown) => validPositions(puzzle, position)).slice(-160);
    if (history.length > 1 || (history.length === 1 && history[0].some((value: number, i: number) => value !== puzzle.start[i]))) {
      histories[level] = history;
    }
  }
  return {
    index: resumeLevel(index, solved, levels.length),
    histories,
    solved,
    usedTips: readUsedTips(stored.usedTips, levels.length)
  };
}

export function SternhafenPage({ demo = false }: { demo?: boolean }) {
  return <GameSaveGate game="sternhafen" demo={demo}>{saved => <SternhafenGame demo={demo} saved={saved} />}</GameSaveGate>;
}

function SternhafenGame({ demo, saved }: { demo: boolean; saved: GameSave }) {
  const [save, setSave] = useState(() => readSave(saved.initial));
  const [hint, setHint] = useState<Move | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [sector, setSector] = useState(0);
  const [boardVersion, setBoardVersion] = useState(0);
  const audio = useBalloonAudio('familyhub-sternhafen-effects');
  const nextButton = useRef<HTMLButtonElement>(null);
  const mapButton = useRef<HTMLButtonElement>(null);
  const focusNext = useRef(false);
  const { index, histories, solved, usedTips } = save;
  const puzzle = levels[index];
  const history = histories[index];
  const positions = history?.at(-1) ?? puzzle.start;
  const canUndo = (history?.length ?? 0) > 1;
  const completed = hasLaunched(puzzle, positions);
  const tutorial = index < 3 && !completed;
  const visibleHint = hint ?? (tutorial ? solvePuzzle(puzzle, positions)?.[0] ?? null : null);
  const tips = tipsLeft(usedTips[index]);
  const tipLabel = tips > 0 ? `Tipp anzeigen, noch ${tips}` : 'Keine Tipps mehr in dieser Runde';
  const finalLevel = index === levels.length - 1;
  const currentSector = Math.floor(index / sectorSize);
  const hintDirection = visibleHint && (puzzle.pieces[visibleHint.piece].axis === 'H'
    ? (visibleHint.to > positions[visibleHint.piece] ? 'rechts' : 'links')
    : (visibleHint.to > positions[visibleHint.piece] ? 'unten' : 'oben'));

  useGameStore(saved, save);

  useEffect(() => {
    const shouldFocus = completed && focusNext.current;
    focusNext.current = false;
    if (!shouldFocus) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => {
      if (document.activeElement === document.body || document.activeElement?.matches('.sh-piece:disabled')) {
        nextButton.current?.focus({ preventScroll: true });
      }
    }, reduced ? 0 : 870);
    return () => window.clearTimeout(timer);
  }, [completed, index]);

  function chooseLevel(level: number) {
    setSave(current => ({ ...current, index: level }));
    setHint(null);
    setMapOpen(false);
  }

  function restart() {
    setSave(current => ({ ...current, histories: { ...current.histories, [index]: [puzzle.start] }, usedTips: { ...current.usedTips, [index]: 0 } }));
    setHint(null);
    setBoardVersion(current => current + 1);
  }

  function makeMove(move: Move) {
    if (completed) return;
    const next = applySlide(puzzle, positions, move);
    if (next === positions) return;
    const won = hasLaunched(puzzle, next);
    setSave(current => ({
      ...current,
      histories: { ...current.histories, [index]: [...(history ?? [puzzle.start]).slice(-159), next] },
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

  /** Ein Tipp, der schon zu sehen ist, kostet nichts. */
  function showTip() {
    if (completed || tips === 0 || visibleHint) return;
    const next = solvePuzzle(puzzle, positions)?.[0];
    if (!next) return;
    setHint(next);
    setSave(current => ({ ...current, usedTips: { ...current.usedTips, [index]: (current.usedTips[index] ?? 0) + 1 } }));
  }

  function undo() {
    if (!history || history.length < 2) return;
    setSave(current => ({ ...current, histories: { ...current.histories, [index]: history.slice(0, -1) } }));
    setHint(null);
  }

  function openMap() {
    setSector(currentSector);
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

  return <div className="sh-world" data-sector={currentSector}>
    <section className="sh-stage" aria-labelledby="sh-title">
      <header className="sh-top">
        <Link className="sh-control" to={demo ? '/games/library-demo' : '/games'} aria-label="Zur Spieleübersicht" title="Zur Spieleübersicht"><ArrowBackRounded /></Link>
        <h1 id="sh-title">Sternhafen</h1>
        <button className="sh-control" type="button" aria-label="Soundeffekte" title={audio.enabled ? 'Ton ausschalten' : 'Ton einschalten'} aria-pressed={audio.enabled} onClick={audio.toggle}>
          {audio.enabled ? <VolumeUpRounded /> : <VolumeOffRounded />}
        </button>
      </header>

      <div className="sh-layout">
        <div className="sh-flight">
          <div className="sh-flight-header">
            <div className="sh-level" aria-label={`Level ${index + 1} von ${levels.length}`}>
              <span aria-hidden="true">{sectors[currentSector].symbol}</span><strong>{index + 1}</strong><span> / {levels.length}</span>
            </div>
            <div className="sh-flight-lights" aria-hidden="true"><i /><i /><i /></div>
          </div>

          <div className="sh-boardpad">
            <DockBoard key={`${index}-${boardVersion}`} puzzle={puzzle} positions={positions} completed={completed}
              hint={visibleHint} onMove={makeMove} />
            <span className="sh-bracket" aria-hidden="true" /><span className="sh-bracket" aria-hidden="true" />
            <span className="sh-bracket" aria-hidden="true" /><span className="sh-bracket" aria-hidden="true" />
            {completed && <div className="sh-celebration">
              <div className="sh-sparks" aria-hidden="true">{sparks.map((spark, i) => <span key={i}>{spark}</span>)}</div>
              <div className="sh-win">
                <div className="sh-win-star" aria-hidden="true"><StarRounded /></div>
                <button ref={nextButton} className="sh-next" type="button" aria-label={finalLevel ? 'Levelkarte öffnen' : `Weiter zu Level ${index + 2}`} onClick={advance}>
                  {finalLevel ? <MapRounded /> : <>{index + 2}<ArrowForwardRounded /></>}
                </button>
              </div>
            </div>}
          </div>

          <footer className="sh-actions">
            <button className="sh-control" type="button" aria-label="Zug zurück" title="Zug zurück" onClick={undo} disabled={!canUndo}><UndoRounded /></button>
            <button className="sh-control" type="button" aria-label="Level neu starten" title="Level neu starten" onClick={restart} disabled={!canUndo && !usedTips[index]}><RestartAltRounded /></button>
            <button className="sh-control sh-hint" type="button" aria-label={tipLabel} title={tipLabel}
              onClick={showTip} disabled={completed || tips === 0}><LightbulbRounded /><span className="sh-tips" aria-hidden="true">{tips}</span></button>
            <button ref={mapButton} className="sh-map-open" type="button" aria-haspopup="dialog" onClick={openMap}>
              <MapRounded aria-hidden="true" /> Levelkarte
            </button>
          </footer>
          <span className="sh-sr" role="status">{completed ? `Level ${index + 1} geschafft!` : visibleHint ? `Tipp: ${visibleHint.piece === 0 ? 'Sternrakete' : `Rover ${visibleHint.piece}`} ${Math.abs(visibleHint.to - positions[visibleHint.piece])} Feld(er) nach ${hintDirection} schieben.` : ''}</span>
        </div>

        <aside className="sh-side-map" aria-label="Level im aktuellen Sektor">
          <h2><MapRounded aria-hidden="true" /> Levelkarte</h2>
          <div className="sh-sector-name"><span aria-hidden="true">{sectors[currentSector].symbol}</span>{sectors[currentSector].name}</div>
          <LevelTiles sector={currentSector} index={index} solved={solved} onChoose={chooseLevel} />
          <div className="sh-badge" aria-label={`${solved.length} Level gelöst`}><StarRounded /> {solved.length} / {levels.length}</div>
        </aside>
      </div>
    </section>

    <Dialog open={mapOpen} onClose={() => setMapOpen(false)} aria-labelledby="sh-map-title" fullWidth maxWidth="sm"
      slotProps={{ paper: { className: 'sh-map', style: { background: 'var(--sh-panel)' } } }}>
      <div className="sh-map-header">
        <h2 id="sh-map-title"><MapRounded aria-hidden="true" /> Levelkarte</h2>
        <button className="sh-control" type="button" aria-label="Levelkarte schließen" onClick={() => setMapOpen(false)}><CloseRounded /></button>
      </div>
      <div className="sh-sectors" role="group" aria-label="Sektoren">
        {sectors.map(({ name, symbol }, i) => <button key={name} type="button" aria-pressed={sector === i} aria-label={`${name}, Level ${i * sectorSize + 1} bis ${(i + 1) * sectorSize}`} onClick={() => setSector(i)}>
          <span aria-hidden="true">{symbol}</span><small>{i * sectorSize + 1}–{(i + 1) * sectorSize}</small>
        </button>)}
      </div>
      <LevelTiles sector={sector} index={index} solved={solved} onChoose={chooseLevel} />
      <div className="sh-badge" aria-label={`${solved.length} Level gelöst`}><StarRounded /> {solved.length} / {levels.length}</div>
    </Dialog>
  </div>;
}
