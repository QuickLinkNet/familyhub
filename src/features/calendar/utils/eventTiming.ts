import type { CalendarDayPart, CalendarEvent } from '../types/calendar';
import { timeFormatter } from './calendarDates';

export type EventPhase = 'past' | 'hot' | 'long' | 'next';

const minutesBetween = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 60_000);
export const eventTime = (value: string) => timeFormatter.format(new Date(value)).replace(/^0/, '');
const dayPartLabels: Record<CalendarDayPart, string> = { MORNING: 'Vormittags', AFTERNOON: 'Nachmittags', EVENING: 'Abends' };
/** Termine ohne Uhrzeit: aus dem Wochenplaner oft nur „Nachmittags“, sonst ganztägig. */
export const allDayLabel = (event: Pick<CalendarEvent, 'dayPart'>, whole = 'Ganztägig') => (event.dayPart ? dayPartLabels[event.dayPart] : whole);
export const eventTimeRange = (event: CalendarEvent) => (event.allDay ? allDayLabel(event) : `${eventTime(event.startsAt)} – ${eventTime(event.endsAt)}`);

/** past = vorbei, long = ab 3 Stunden, hot = läuft oder beginnt in 30 Minuten. */
export function eventPhase(event: CalendarEvent, now: Date): EventPhase {
  const start = new Date(event.startsAt);
  const end = new Date(event.endsAt);
  if (end <= now) return 'past';
  if (minutesBetween(start, end) >= 180) return 'long';
  return minutesBetween(now, start) <= 30 ? 'hot' : 'next';
}

/** Große Zahl der „Als Nächstes“-Karte. */
export function countdown(event: CalendarEvent, now: Date) {
  const start = new Date(event.startsAt);
  const minutes = minutesBetween(now, start);
  if (start.toDateString() !== now.toDateString() && minutes > 0) return { value: eventTime(event.startsAt), unit: 'morgen' };
  if (minutes <= 0) return { value: 'Jetzt', unit: '' };
  if (minutes < 60) return { value: String(minutes), unit: minutes === 1 ? 'Minute' : 'Minuten' };
  if (minutes < 360) return { value: String(Math.floor(minutes / 60)), unit: minutes % 60 ? `Std ${minutes % 60} Min` : 'Std' };
  return { value: eventTime(event.startsAt), unit: 'Uhr' };
}

/** „läuft gerade“, „in 18 Min“, sonst leer. */
export function soonLabel(event: CalendarEvent, now: Date) {
  const minutes = minutesBetween(now, new Date(event.startsAt));
  if (minutes <= 0) return 'läuft gerade';
  return minutes < 60 ? `in ${minutes} Min` : '';
}

/** Nächster Termin mit Uhrzeit: erst was noch kommt, sonst was gerade läuft. */
export function nextTimedEvent(events: CalendarEvent[], now: Date) {
  const open = events.filter(event => !event.allDay && new Date(event.endsAt) > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return open.find(event => new Date(event.startsAt) >= now) ?? open[0];
}

/** Verteilt überlappende Termine auf Zeilen. `minHours` ist die kleinste sichtbare Breite eines Termins. */
export function packRows<T extends { start: number; end: number }>(items: T[], minHours: (item: T) => number) {
  const rowEnds: number[] = [];
  return [...items].sort((a, b) => a.start - b.start || b.end - a.end).map(item => {
    const end = Math.max(item.end, item.start + minHours(item));
    const free = rowEnds.findIndex(rowEnd => rowEnd <= item.start + 0.01);
    const row = free < 0 ? rowEnds.length : free;
    rowEnds[row] = end;
    return { ...item, end, row };
  });
}
