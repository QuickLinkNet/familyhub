import type { HouseholdRecurrence } from '../types/household';

const toDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return { year, month: month - 1, day };
};
const toValue = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

/**
 * Nächster Termin nach dem Erledigen, gleiche Regel wie HouseholdChoreService::nextDueDate.
 * Überfälliges zählt ab heute, Monatliches bleibt im Folgemonat.
 */
export function nextDueAfter(chore: { nextDueDate: string; recurrence: HouseholdRecurrence }, today: string): string | null {
  const { year, month, day } = toDate(chore.nextDueDate < today ? today : chore.nextDueDate);
  switch (chore.recurrence) {
    case 'DAILY': return toValue(new Date(year, month, day + 1));
    case 'WEEKLY': return toValue(new Date(year, month, day + 7));
    case 'BIWEEKLY': return toValue(new Date(year, month, day + 14));
    case 'MONTHLY': return toValue(new Date(year, month + 1, Math.min(day, new Date(year, month + 2, 0).getDate())));
    default: return null;
  }
}
