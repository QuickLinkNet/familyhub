import { useMemo, useState } from 'react';
import { FavoriteRounded } from '@mui/icons-material';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { GameSaveGate } from '../progress/GameSaveGate';
import { useGameStore, type GameSave } from '../progress/useGameSave';
import { ArcadeShell } from './ArcadeShell';
import { LoveGame } from './LoveGame';
import { LoveStart } from './LoveStart';
import { NumberPaper } from './NumberPaper';
import { NumberSizes } from './NumberSizes';
import { useLoveGame } from './useLoveGame';
import { useNumberGame } from './useNumberGame';
import './numbers.css';
import './love.css';

type Mode = 'paper' | 'love';

const readMode = (saved: unknown): Mode => (saved as { mode?: unknown } | null)?.mode === 'love' ? 'love' : 'paper';

export function NumberFunPage({ demo = false }: { demo?: boolean }) {
  return <GameSaveGate game="zahlenfunken" demo={demo}>{saved => <NumberFunGame demo={demo} saved={saved} />}</GameSaveGate>;
}

/** Zwei Spielarten in einem Spielstand. „Verliebte Zahlen“ sehen vorerst nur Erwachsene, Kinder landen wie immer im Zettelspiel. */
function NumberFunGame({ demo, saved }: { demo: boolean; saved: GameSave }) {
  const { isAdult } = useCurrentUser();
  const paper = useNumberGame(saved.initial);
  const love = useLoveGame(saved.initial);
  const [mode, setMode] = useState(() => readMode(saved.initial));
  const [choosing, setChoosing] = useState(true);
  const [startGuide, setStartGuide] = useState(false);
  useGameStore(saved, useMemo(() => {
    const { hearts, ...rest } = love.save;
    return { ...paper.save, best: { ...paper.save.best, ...hearts }, mode, love: rest };
  }, [paper.save, love.save, mode]));

  if (!isAdult) return <NumberPaper play={paper} demo={demo} />;

  const play = (isFirst: boolean) => { setStartGuide(isFirst); setChoosing(false); };
  if (!choosing && mode === 'paper' && paper.game) return <NumberPaper play={paper} demo={demo} startGuide={startGuide} onLove={() => { setMode('love'); setChoosing(true); }} />;
  if (!choosing && mode === 'love' && love.game) return <LoveGame play={love} game={love.game} demo={demo} startGuide={startGuide} onChoose={() => setChoosing(true)} />;

  return <ArcadeShell game="numbers" demo={demo} title="Zahlenfunken" symbol="✦">
    <div className="arc-console number-start">
      <div className="love-modes" role="group" aria-label="Spielart">
        <button type="button" className="arc-icon" aria-pressed={mode === 'paper'} onClick={() => setMode('paper')}>Zettelspiel</button>
        <button type="button" className="arc-icon" aria-pressed={mode === 'love'} onClick={() => setMode('love')}><FavoriteRounded aria-hidden="true" /> Verliebte Zahlen</button>
      </div>
      {mode === 'love'
        ? <LoveStart play={love} onPlay={() => play(!Object.keys(love.save.games).length)} />
        : <><h2>Welches Feld?</h2><NumberSizes save={paper.save} onChoose={size => { play(!paper.save.size); paper.open(size); }} /></>}
    </div>
  </ArcadeShell>;
}
