import { ButtonBase } from '@mui/material';
import { formatDay } from '../../../utils/dates';
import type { BoardCard, BoardKid } from '../types/board';
import { markId, type CellMagnet } from '../utils/boardCells';
import { magnetTilt, nameList } from '../utils/boardView';
import { Magnet } from './Magnet';

export interface CellActions {
  freshId: string | null;
  onToggle: (card: BoardCard, kid: BoardKid, date: string) => void;
  /** Mehrere Kinder in einem Feld: erst fragen, wer es war. */
  onChoose: (anchor: HTMLElement, card: BoardCard, date: string) => void;
}

interface BoardCellProps extends CellActions {
  card: BoardCard;
  date: string;
  today: string;
  magnets: CellMagnet[];
  /** Finger statt Maus: ab drei Magneten wären einzelne zu klein zum Treffen. */
  coarse: boolean;
}

const stateWord = { set: 'erledigt', open: 'noch offen', blank: 'nicht gesetzt' };

/** Ein Feld der Tafel mit den Magneten eines Tages. */
export function BoardCell({ card, date, today, magnets, coarse, freshId, onToggle, onChoose }: BoardCellProps) {
  const day = formatDay(date, { weekday: 'long' });
  const editable = magnets.filter(magnet => magnet.editable);
  const crowd = ['', '', ' is-pair', ' is-many'][magnets.length] ?? ' is-crowd';
  const label = ({ kid, state }: CellMagnet) => `${card.title}, ${kid.name}, ${day}, ${stateWord[state]}`;
  const draw = ({ kid, state }: CellMagnet) => {
    const id = markId({ cardId: card.id, memberId: kid.id, date });
    return state !== 'blank' && <Magnet key={kid.id} kid={kid} state={state} tilt={magnetTilt(id)} fresh={id === freshId} />;
  };

  if (editable.length === 1 && magnets.length === 1) {
    const [only] = magnets;
    return <ButtonBase className="fh-cell is-button" aria-label={label(only)} aria-pressed={only.state === 'set'} onClick={() => onToggle(card, only.kid, date)}>{draw(only)}</ButtonBase>;
  }
  if (editable.length > 0 && (date < today || (coarse && magnets.length > 2))) {
    const done = magnets.filter(magnet => magnet.state === 'set').map(magnet => magnet.kid.name);
    return (
      <ButtonBase className={`fh-cell is-button${crowd}`} aria-haspopup="dialog" aria-label={`${card.title}, ${day}, ${done.length ? `erledigt von ${nameList(done)}` : 'noch leer'}. Magnete ändern`} onClick={event => onChoose(event.currentTarget, card, date)}>
        {magnets.map(draw)}
      </ButtonBase>
    );
  }
  return (
    <div className={`fh-cell${crowd}`}>
      {magnets.map(magnet => (magnet.editable
        ? <ButtonBase key={magnet.kid.id} className="fh-magnet-button" aria-label={label(magnet)} aria-pressed={magnet.state === 'set'} onClick={() => onToggle(card, magnet.kid, date)}>{draw(magnet)}</ButtonBase>
        : <span key={magnet.kid.id} role="img" aria-label={label(magnet)}>{draw(magnet)}</span>))}
    </div>
  );
}
