import { apiDelete, apiGet, apiPost, apiPut } from '../../../services/apiClient';
import type { CalendarEvent, CalendarEventInput, FamilyCalendar } from '../types/calendar';
import { presentCalendarEvent } from '../utils/privateEvent';

export const getCalendars = (signal?: AbortSignal) => apiGet<FamilyCalendar[]>('/calendars', signal);

export const getCalendarEvents = (from: string, to: string, wall: boolean, signal?: AbortSignal) => {
  const query = new URLSearchParams(wall ? { from, to, surface: 'wall' } : { from, to });
  return apiGet<CalendarEvent[]>(`/calendar-events?${query.toString()}`, signal).then(events => events.map(presentCalendarEvent));
};

export const createCalendarEvent = (input: CalendarEventInput) => apiPost<CalendarEvent>('/calendar-events', input);
export const updateCalendarEvent = (id: string, input: CalendarEventInput) => apiPut<CalendarEvent>(`/calendar-events/${id}`, input);
/** Lässt einen einzelnen Tag einer Serie ausfallen. */
export const skipCalendarDay = (id: string, date: string) => apiPut<void>(`/calendar-events/${id}/skips/${date}`, {});
export const deleteCalendarEvent = (id: string) => apiDelete<void>(`/calendar-events/${id}`);
