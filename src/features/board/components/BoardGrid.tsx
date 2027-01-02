import { PushPinRounded } from '@mui/icons-material';
import { useMediaQuery } from '@mui/material';
import { formatDay, shortWeekday } from '../../../utils/dates';
import { weekDays } from '../../../utils/weeks';
import type { BoardCard } from '../types/board';
import { cellMagnets, type BoardContext } from '../utils/boardCells';
import { BoardCell, type CellActions } from './BoardCell';
import { CardStrip } from './CardStrip';

interface BoardGridProps extends CellActions {
  sections: { tasks: BoardCard[]; rules: BoardCard[] };
  weekStart: string;
  context: BoardContext;
  /** „Das mache ich“ statt „Das machen wir“. */
  own: boolean;
  /** Nur Eltern ändern Karten. */
  onEdit?: (card: BoardCard) => void;
  /** Gerade schwebt eine Karte über der Tafel: Hier landet sie. */
  dropInto: 'tasks' | 'rules' | null;
}

/** Karten mal Wochentage. Eine echte Tabelle, damit Vorleseprogramme Karte und Tag nennen. */
export function BoardGrid({ sections, weekStart, context, own, onEdit, dropInto, ...actions }: BoardGridProps) {
  const coarse = useMediaQuery('(pointer: coarse)');
  const days = weekDays(weekStart);
  const { today } = context;
  const dayClass = (date: string) => (date === today ? 'is-today' : date > today ? 'is-future' : undefined);
  const row = (card: BoardCard) => (
    <tr key={card.id}>
      <th scope="row">
        <CardStrip card={card} showStars onClick={onEdit && (() => onEdit(card))} aria-label={onEdit && `${card.title} ändern`} />
      </th>
      {days.map(date => <td key={date} className={dayClass(date)}><BoardCell {...actions} card={card} date={date} today={today} coarse={coarse} magnets={cellMagnets(card, date, context)} /></td>)}
    </tr>
  );
  const slot = <tr className="fh-board-slot"><td colSpan={8}><span><PushPinRounded />Loslassen zum Anheften</span></td></tr>;
  return (
    <table className="fh-board-table" aria-label="Wochentafel">
      <thead>
        <tr>
          <th scope="col" className="fh-board-lead">{own ? 'Das mache ich' : 'Das machen wir'}</th>
          {days.map(date => (
            <th key={date} scope="col" className={dayClass(date)} aria-label={formatDay(date, { weekday: 'long', day: 'numeric', month: 'long' })}>
              <span className="fh-board-day"><b>{shortWeekday(date)}</b><small>{date === today ? 'heute' : `${Number(date.slice(8))}.`}</small></span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sections.tasks.map(row)}
        {dropInto === 'tasks' && slot}
      </tbody>
      {(sections.rules.length > 0 || dropInto === 'rules') && (
        <tbody>
          <tr className="fh-board-divider"><th scope="rowgroup" colSpan={8}><span aria-hidden="true">💛</span> <strong>{own ? 'Darauf achte ich' : 'Darauf achten wir'}</strong> <small>{context.isAdult ? 'Magnete setzen nur die Eltern' : 'Diese Magnete setzen deine Eltern'}</small></th></tr>
          {sections.rules.map(row)}
          {dropInto === 'rules' && slot}
        </tbody>
      )}
    </table>
  );
}
