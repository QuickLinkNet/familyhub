import type { CalendarEvent } from '../types/calendar';

/**
 * Private Termine anderer Personen liefert der Server nur maskiert: ohne Titel,
 * Ort, Notiz und Erinnerungen. Details sieht ausschließlich, wer den Termin angelegt hat.
 */
export const isMaskedEvent = (event: Pick<CalendarEvent, 'masked'>) => event.masked === true;

/** „Termin von Alex“: neutraler Titel für einen fremden privaten Termin. */
export const maskedTitle = (event: Pick<CalendarEvent, 'createdBy'>) =>
  event.createdBy?.name ? `Termin von ${event.createdBy.name}` : 'Privater Termin';

/** Gibt maskierten Terminen überall denselben lesbaren Titel. */
export const presentCalendarEvent = (event: CalendarEvent): CalendarEvent =>
  isMaskedEvent(event) ? { ...event, title: maskedTitle(event), description: null, location: null } : event;
