import type { BoardCard, BoardKid, BoardMark } from '../types/board';

/** set = Magnet hängt, open = heute noch offen, blank = vergangener Tag, den Eltern nachtragen können. */
export type MagnetState = 'set' | 'open' | 'blank';
export interface CellMagnet { kid: BoardKid; state: MagnetState; editable: boolean }

export interface BoardContext {
  kids: BoardKid[];
  marks: ReadonlySet<string>;
  today: string;
  isCurrentWeek: boolean;
  userId: string | undefined;
  isAdult: boolean;
}

export const markId = ({ cardId, memberId, date }: BoardMark) => `${cardId}|${memberId}|${date}`;

/** 1 = Montag … 7 = Sonntag, wie auf dem Server. */
const weekdayOf = (date: string) => new Date(`${date}T12:00:00`).getDay() || 7;

/** Kinder setzen nur eigene Magnete, nur heute und keine Regeln. Eltern füllen die laufende Woche. Der Server prüft dasselbe. */
function mayEdit(card: BoardCard, kid: BoardKid, date: string, { isCurrentWeek, today, isAdult, userId }: BoardContext) {
  if (!isCurrentWeek || date > today) return false;
  return isAdult || (kid.id === userId && date === today && card.kind === 'TASK');
}

/** Was in einem Feld zu sehen ist. Leere Felder bleiben leer, es gibt kein „verpasst“. */
export function cellMagnets(card: BoardCard, date: string, context: BoardContext): CellMagnet[] {
  return context.kids.flatMap((kid): CellMagnet[] => {
    const editable = mayEdit(card, kid, date, context);
    if (context.marks.has(markId({ cardId: card.id, memberId: kid.id, date }))) return [{ kid, state: 'set', editable }];
    const scheduled = card.members.find(member => member.memberId === kid.id)?.weekdays.includes(weekdayOf(date)) ?? false;
    if (!context.isCurrentWeek || !scheduled) return [];
    if (date === context.today && (context.isAdult || card.kind === 'TASK')) return [{ kid, state: 'open', editable }];
    return date < context.today && editable ? [{ kid, state: 'blank', editable }] : [];
  });
}
