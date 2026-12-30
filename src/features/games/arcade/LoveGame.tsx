import { useEffect, useRef, useState } from 'react';
import { ArrowForwardRounded, FavoriteRounded, GridViewRounded, HelpOutlineRounded, LightbulbRounded, ShuffleRounded, UndoRounded } from '@mui/icons-material';
import { ArcadeShell } from './ArcadeShell';
import { LoveBoard } from './LoveBoard';
import { LoveCouples, LoveHearts } from './LoveCouples';
import { LoveGuide } from './LoveGuide';
import { couplesLeft, heartsOf, isLoveDone, loveSizes, type LoveGame as Game } from './loveNumbers';
import { placeOf, type LovePlay } from './useLoveGame';

/** Der Satz unter dem Feld sagt immer, was als Nächstes hilft. */
function cueFor({ target, values }: Game, { selected, hint, flash, stuck }: LovePlay) {
  if (stuck) return 'Nichts passt mehr. Gleich wird gemischt.';
  if (flash) {
    const [a, b] = flash.tiles.map(tile => values[tile]);
    if (!flash.miss) return `${a} + ${b} = ${target}. Verliebt!`;
    return flash.miss === 'apart' ? 'Fast! Die beiden müssen sich berühren.' : `${a} + ${b} = ${a + b}. Du brauchst ${target}.`;
  }
  if (selected !== null) {
    const value = values[selected];
    return value * 2 === target ? `Such noch eine ${value} direkt daneben.` : `Such eine ${target - value} direkt neben der ${value}.`;
  }
  if (hint) return `${values[hint[0]]} + ${values[hint[1]]} = ${target}`;
  return `Welche zwei Nachbarn ergeben ${target}?`;
}

const praise: Record<number, string> = { 3: 'Ganz ohne Hilfe!', 2: 'Mit einer Hilfe', 1: 'Feld leer geräumt' };

export function LoveGame({ play, game, demo, startGuide, onChoose }: { play: LovePlay; game: Game; demo: boolean; startGuide: boolean; onChoose: () => void }) {
  const [guide, setGuide] = useState(startGuide);
  const field = useRef<HTMLDivElement>(null);
  const endButton = useRef<HTMLButtonElement>(null);
  const refocus = useRef<{ x: number; y: number } | null>(null);
  const { selected, hint, flash, stuck } = play;
  const { columns, values, target, size } = game;
  const done = isLoveDone(game);
  const left = couplesLeft(game);
  const shown = selected ?? (flash && !flash.miss ? flash.tiles[0] : hint?.[0]);

  // Wer mit der Tastatur spielt, behält nach einem Paar den Platz auf dem Feld.
  useEffect(() => {
    if (done) endButton.current?.focus();
    else if (refocus.current) {
      const column = columns[Math.min(refocus.current.x, columns.length - 1)];
      field.current?.querySelector<HTMLElement>(`[data-tile="${column[Math.min(refocus.current.y, column.length - 1)]}"]`)?.focus();
    }
    refocus.current = null;
  }, [columns, done]);

  const pick = (tile: number, keyboard: boolean) => {
    const place = placeOf(game, tile);
    if (play.pick(tile) && keyboard) refocus.current = place;
  };

  return <ArcadeShell game="numbers" demo={demo} title="Zahlenfunken" symbol="✦">
    <div className="arc-console number-console love-console">
      <div className="arc-stats">
        <span className="arc-tag">Runde {game.round}</span>
        <span className="love-goal" role="img" aria-label={`Zielzahl ${target}`}><FavoriteRounded /><strong>{target}</strong></span>
        <span className="arc-tag">{left === 1 ? 'noch 1 Paar' : `noch ${left} Paare`}</span>
      </div>
      <div className="number-view">
        <div className="number-field love-field" ref={field} data-stuck={stuck}>
          <LoveBoard key={play.board} values={values} columns={columns} width={loveSizes[size]} selected={selected} hint={hint} flash={flash} onPick={pick} />
        </div>
        {done && <div className="arc-win">
          <LoveHearts count={heartsOf(game)} />
          <strong>Alle verliebt!</strong>
          <span>{praise[heartsOf(game)]}</span>
          <button ref={endButton} className="arc-primary" type="button" onClick={play.next}>Runde {game.round + 1} <ArrowForwardRounded aria-hidden="true" /></button>
          <button className="arc-icon love-other" type="button" onClick={onChoose}>Andere Zahl</button>
        </div>}
      </div>
      <LoveCouples target={target} now={shown === undefined || shown === null ? undefined : values[shown]} />
      <p className="number-cue" role="status">{done ? 'Geschafft! Das Feld ist leer.' : cueFor(game, play)}</p>
      <div className="arc-controls">
        <button className="arc-icon" type="button" aria-label="Zug zurück" disabled={!play.canUndo} onClick={play.undo}><UndoRounded /></button>
        <button className="arc-icon" type="button" aria-label="Tipp zeigen" disabled={done || stuck || Boolean(hint)} onClick={play.showTip}><LightbulbRounded /></button>
        <button className="arc-primary number-plus" type="button" aria-label="Übrige Zahlen mischen" data-nudge={stuck} disabled={done || stuck} onClick={play.mix}><ShuffleRounded /></button>
        <button className="arc-icon" type="button" aria-label="So geht’s" aria-haspopup="dialog" onClick={() => setGuide(true)}><HelpOutlineRounded /></button>
        <button className="arc-icon" type="button" aria-label="Zahl und Größe wählen" onClick={onChoose}><GridViewRounded /></button>
      </div>
    </div>
    {guide && <LoveGuide onClose={() => setGuide(false)} />}
  </ArcadeShell>;
}
