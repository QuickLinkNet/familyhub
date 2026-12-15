import type { CalendarView } from '../components/CalendarHeader';

export const sameIds = (left: string[], right: string[]) => left.length === right.length && left.every((id, index) => id === right[index]);

export function initialCalendarView(): CalendarView {
  if (typeof window === 'undefined') return 'month';
  if (window.innerWidth < 600) return 'day';
  if (window.innerWidth < 1200) return 'five-day';
  return 'month';
}

export function isoWeekNumber(date: Date) {
  const monday = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = monday.getUTCDay() || 7;
  monday.setUTCDate(monday.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(monday.getUTCFullYear(), 0, 1));
  return Math.ceil(((monday.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function periodNounForView(view: CalendarView) {
  return view === 'day' || view === 'timeline' ? 'Tag' : view === 'five-day' ? 'Zeitraum' : view === 'week' ? 'Woche' : 'Monat';
}
