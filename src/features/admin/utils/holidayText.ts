import { localDate, parseDay, formatDay } from '../../../utils/dates';
import type { HolidayEventPreview } from '../types/holiday';

const startDay = (event: HolidayEventPreview) => (event.startsAt ?? event.starts_at ?? '').slice(0, 10);

/** „24. Dez.“, oder „läuft“ bei Ferien, die schon begonnen haben. */
export const startLabel = (event: HolidayEventPreview, now: Date) =>
  (startDay(event) < localDate(now) ? 'läuft' : formatDay(parseDay(startDay(event)), { day: 'numeric', month: 'short' }));

export const isSchoolHoliday = (event: HolidayEventPreview) => event.calendarName?.startsWith('Schulferien') ?? false;

/** „Weihnachtsferien ab 24. Dez.“ für die Vorschau. */
export function nextLabel(events: HolidayEventPreview[], now: Date) {
  const event = events[0];
  if (!event) return 'nichts in den nächsten zwölf Monaten';
  return startDay(event) < localDate(now) ? `${event.title}, läuft gerade` : `${event.title} ab ${startLabel(event, now)}`;
}
