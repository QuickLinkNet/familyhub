import { addDays, daysBetween, localDate, overdueSince, parseDay, shortDay, shortWeekday } from '../../../utils/dates';
import { householdCategories } from '../constants/householdOptions';
import type { HouseholdCategory, HouseholdChore } from '../types/household';

export interface Room {
  category: HouseholdCategory;
  label: string;
  status: 'overdue' | 'due' | 'ok' | 'empty';
  /** „Seit gestern“, „2 heute“, „Fr wieder“ … */
  text: string;
  dueCount: number;
}

export const weekEnd = (today = localDate()) => localDate(addDays(parseDay(today), 7));

/** Ein Zimmer je Bereich. Licht brennt, wenn dort heute etwas dran ist. */
export function buildRooms(chores: HouseholdChore[], today = localDate()): Room[] {
  return householdCategories.map(({ value, label }) => {
    const own = chores.filter(chore => chore.category === value).sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
    const due = own.filter(chore => chore.nextDueDate <= today);
    const room = { category: value, label, dueCount: due.length };
    if (!own.length) return { ...room, status: 'empty', text: 'Nichts geplant' };
    const first = own[0].nextDueDate;
    if (first < today) return { ...room, status: 'overdue', text: due.length === 1 ? overdueSince(first, today) : `${due.length} dran` };
    if (due.length) return { ...room, status: 'due', text: due.length === 1 ? 'Heute dran' : `${due.length} heute` };
    return { ...room, status: 'ok', text: daysBetween(today, first) <= 7 ? `${shortWeekday(first)} wieder` : shortDay(first) };
  });
}
