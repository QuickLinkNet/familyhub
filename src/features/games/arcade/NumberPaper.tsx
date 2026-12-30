import { useEffect, useRef, useState } from 'react';
import {
  AddRounded, ArrowForwardRounded, EmojiEventsRounded, FavoriteRounded, GridViewRounded, HelpOutlineRounded, LightbulbRounded, RestartAltRounded,
  StarRounded, UndoRounded
} from '@mui/icons-material';
import { ArcadeDialog, ArcadeShell } from './ArcadeShell';
import { NumberBoard } from './NumberBoard';
import { NumberGuide } from './NumberGuide';
import { NumberSizes } from './NumberSizes';
import { canAdd, isCleared, isLost, numberPoints, numberSizes, totalPoints, type NumberGame, type NumberLink } from './numberMatch';
import type { NumberPlay } from './useNumberGame';

/** Der Satz unter dem Feld sagt immer, was als Nächstes hilft. */
function cueFor({ cells, size }: NumberGame, selected: number | null, hint: NumberLink | null, stuck: boolean) {
  if (stuck) return 'Nichts passt mehr. Tipp auf das Plus!';
  if (hint?.wrap) return 'Reihenende und Reihenanfang passen auch.';
  if (hint) return cells[hint.from] === cells[hint.to] ? `Zweimal die ${cells[hint.from]}: ein Paar!` : `${cells[hint.from]} + ${cells[hint.to]} = 10`;
  if (selected === null) return 'Welche zwei Zahlen passen zusammen?';
  const value = cells[selected];
  return value === 5 || numberSizes[size].highest < 9 ? `Such noch eine ${value}.` : `Such eine ${value} oder eine ${10 - value}.`;
}

interface NumberPaperProps {
  play: NumberPlay;
  demo: boolean;
  startGuide?: boolean;
  /** Wechsel zu „Verliebte Zahlen“. Fehlt, wenn es nur das Zettelspiel gibt. */
  onLove?: () => void;
}

/** Das klassische Zettelspiel (Spec 28). */
export function NumberPaper({ play, demo, startGuide = false, onLove }: NumberPaperProps) {
  const [dialog, setDialog] = useState<'guide' | 'sizes' | null>(startGuide ? 'guide' : null);
  const field = useRef<HTMLDivElement>(null);
  const endButton = useRef<HTMLButtonElement>(null);
  const refocus = useRef<number | null>(null);
  const { save, game } = play;
  const cells = game?.cells;
  const ended = Boolean(game && (isCleared(game) || isLost(game)));
  const freshFrom = play.game ? play.freshFrom : Infinity;
  const hintFrom = play.game && play.tipOpen ? play.hint?.from : undefined;

  // Neue Zahlen und Tipps können unter dem Rand liegen.
  useEffect(() => {
    const cell = freshFrom < Infinity ? freshFrom : hintFrom;
    if (cell !== undefined) field.current?.querySelector(`[data-cell="${cell}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [freshFrom, hintFrom]);
  // Wer mit der Tastatur spielt, behält nach einem Paar den Platz auf dem Feld.
  useEffect(() => {
    if (ended) endButton.current?.focus();
    else if (refocus.current !== null) {
      const tiles = [...field.current?.querySelectorAll<HTMLElement>('button[data-cell]') ?? []];
      (tiles.find(tile => Number(tile.dataset.cell) >= refocus.current!) ?? tiles.at(-1))?.focus();
    }
    refocus.current = null;
  }, [cells, ended]);

  if (!play.game) return <ArcadeShell game="numbers" demo={demo} title="Zahlenfunken" symbol="✦">
    <div className="arc-console number-start">
      <h2>Welches Feld?</h2>
      <NumberSizes save={save} onChoose={size => { play.open(size); setDialog('guide'); }} />
    </div>
  </ArcadeShell>;

  const { selected, hint, flash, pair, guided } = play;
  const { columns } = numberSizes[play.game.size];
  const total = totalPoints(play.game);
  const cleared = isCleared(play.game);
  const stuck = !ended && !pair;
  const record = Math.max(save.best[play.game.size], total);
  const cue = ended ? '' : cueFor(play.game, selected, hint, stuck);
  const pick = (cell: number, keyboard: boolean) => { if (play.pick(cell) && keyboard) refocus.current = cell; };

  return <ArcadeShell game="numbers" demo={demo} title="Zahlenfunken" symbol="✦" team={save.team} toggleTeam={play.toggleTeam}>
    <div className="arc-console number-console">
      <div className="arc-stats">
        <span className="arc-tag">Runde {play.game.round}</span>
        <span className="number-score"><strong>{total}</strong> {total === 1 ? 'Punkt' : 'Punkte'}</span>
        <span className="arc-tag" title="Rekord"><EmojiEventsRounded aria-hidden="true" /><span className="arc-sr">Rekord </span>{record}</span>
      </div>
      {save.team && <div className="arc-team" aria-label={`Person ${play.game.turn + 1} ist dran`}>
        <span data-active={play.game.turn === 0}>● {play.game.points[0]}</span>
        <span data-active={play.game.turn === 1}>◆ {play.game.points[1]}</span>
      </div>}
      <div className="number-view">
        <div className="number-field" ref={field}>
          <NumberBoard columns={columns} cells={play.game.cells} selected={selected} hint={hint} gesture={guided && selected === null && !dialog && !flash}
            flash={flash} rise={play.rise} freshFrom={freshFrom} pips={play.game.size === 'small'} onPick={pick} />
        </div>
        {ended && <div className="arc-win">
          <StarRounded aria-hidden="true" />
          <strong>{cleared ? 'Feld leer!' : total >= record ? 'Neuer Rekord!' : 'Gut gespielt!'}</strong>
          <span>{cleared ? `${numberPoints.board} Punkte extra` : `${total} Punkte in Runde ${play.game.round}`}</span>
          <button ref={endButton} className="arc-primary" type="button" onClick={cleared ? play.next : play.restart}>
            {cleared ? <>Runde {play.game.round + 1} <ArrowForwardRounded aria-hidden="true" /></> : <><RestartAltRounded aria-hidden="true" /> Nochmal</>}
          </button>
        </div>}
      </div>
      <p className="number-cue" role="status">{ended ? (cleared ? 'Geschafft! Das Feld ist leer.' : 'Kein Paar und kein Plus mehr.') : cue}</p>
      <div className="arc-controls">
        <button className="arc-icon" type="button" aria-label="Zug zurück" disabled={!play.canUndo} onClick={play.undo}><UndoRounded /></button>
        <button className="arc-icon" type="button" aria-label={`Tipp zeigen, noch ${play.game.tips}`} disabled={ended || !pair || (!play.game.tips && !play.tipOpen)}
          onClick={play.showTip}><LightbulbRounded /><span className="arc-badge" aria-hidden="true">{play.game.tips}</span></button>
        <button className="arc-primary number-plus" type="button" aria-label={`Übrige Zahlen unten anschreiben, noch ${play.game.adds}`} data-nudge={stuck}
          disabled={ended || !canAdd(play.game)} onClick={play.add}><AddRounded /><span className="arc-badge" aria-hidden="true">{play.game.adds}</span></button>
        <button className="arc-icon" type="button" aria-label="So geht’s" aria-haspopup="dialog" onClick={() => setDialog('guide')}><HelpOutlineRounded /></button>
        <button className="arc-icon" type="button" aria-label="Spielfeld wählen" aria-haspopup="dialog" onClick={() => setDialog('sizes')}><GridViewRounded /></button>
      </div>
    </div>
    {dialog === 'guide' && <NumberGuide onClose={() => setDialog(null)} />}
    <ArcadeDialog open={dialog === 'sizes'} onClose={() => setDialog(null)} title="Spielfeld" className="number-dialog" icon={<GridViewRounded />}>
      <NumberSizes save={save} onChoose={size => { play.open(size); setDialog(null); }} />
      <button className="arc-icon number-restart" type="button" onClick={() => { play.restart(); setDialog(null); }}><RestartAltRounded /> Neu anfangen</button>
      {onLove && <button className="arc-icon number-restart" type="button" onClick={onLove}><FavoriteRounded /> Verliebte Zahlen</button>}
    </ArcadeDialog>
  </ArcadeShell>;
}
