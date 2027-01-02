import { ButtonBase } from '@mui/material';
import { shortWeekday } from '../../../utils/dates';
import { weekDays } from '../../../utils/weeks';
import type { BoardCard } from '../types/board';
import { cellMagnets, markId, type BoardContext } from '../utils/boardCells';
import { openFirst } from '../utils/boardView';
import { BoardCell, type CellActions } from './BoardCell';
import { CardStrip } from './CardStrip';
import { Magnet } from './Magnet';

interface BoardPhoneProps extends CellActions {
  sections: { tasks: BoardCard[]; rules: BoardCard[] };
  weekStart: string;
  context: BoardContext;
  /** Alle Kinder zeigen: dann zählt nur heute, dafür mit großen Magneten. */
  everyone: boolean;
  onEdit?: (card: BoardCard) => void;
}

/** Tafel am Handy: je Karte eine Wochenzeile, heute Offenes oben, Regeln unten. */
export function BoardPhone({ sections, weekStart, context, everyone, onEdit, ...actions }: BoardPhoneProps) {
  const { today } = context;
  const days = weekDays(weekStart);
  const onlyToday = everyone && context.isCurrentWeek && context.kids.length > 1;

  const weekRow = (card: BoardCard) => (
    <div className="fh-phone-week">
      {days.map(date => (
        <div key={date} className={date === today ? 'is-today' : date > today ? 'is-future' : undefined}>
          <small aria-hidden="true">{shortWeekday(date)}</small>
          <BoardCell {...actions} card={card} date={date} today={today} coarse magnets={cellMagnets(card, date, context)} />
        </div>
      ))}
    </div>
  );
  const todayRow = (card: BoardCard) => (
    <div className="fh-phone-today">
      {cellMagnets(card, today, context).map(({ kid, state, editable }) => (
        <ButtonBase key={kid.id} disabled={!editable} aria-pressed={state === 'set'} aria-label={`${card.title}, ${kid.name}, heute, ${state === 'set' ? 'erledigt' : 'noch offen'}`} onClick={() => actions.onToggle(card, kid, today)}>
          <Magnet kid={kid} state={state} fresh={markId({ cardId: card.id, memberId: kid.id, date: today }) === actions.freshId} />
          {kid.name}
        </ButtonBase>
      ))}
    </div>
  );
  const row = (card: BoardCard) => (
    <li key={card.id}>
      <CardStrip card={card} showStars onClick={onEdit && (() => onEdit(card))} aria-label={onEdit && `${card.title} ändern`} />
      {onlyToday ? todayRow(card) : weekRow(card)}
    </li>
  );
  const shown = (cards: BoardCard[]) => openFirst(onlyToday ? cards.filter(card => cellMagnets(card, today, context).length > 0) : cards, context, actions.freshId);
  const rules = shown(sections.rules);
  return (
    <div className="fh-phone-board">
      <ul aria-label="Aufgaben">{shown(sections.tasks).map(row)}</ul>
      {rules.length > 0 && (
        <>
          <h2 className="fh-phone-divider"><span aria-hidden="true">💛</span> Darauf achten wir</h2>
          <ul aria-label="Regeln">{rules.map(row)}</ul>
        </>
      )}
    </div>
  );
}
