import { useCalendarEvents, useCalendars } from '../../calendar/hooks/useCalendar';
import { addDays, eventsOnDay, startOfDay } from '../../calendar/utils/calendarDates';
import { holidayHint, isSchoolHolidayEvent } from '../utils/kidDay';
import { concernsKid, kidTimeline } from '../utils/kidTimeline';

/** Ferien kündigen sich bis zu acht Wochen vorher an. */
const holidayLookahead = 56;

/** Termine des Kindes für heute und morgen plus Ferien-Hinweis. Gefiltert wird hier, nicht auf dem Server. */
export function useKidCalendar(kidId: string | undefined, now: Date, evening: boolean) {
  const dayStart = startOfDay(now);
  // Gleicher Zeitraum wie „Heute im Haus“ auf der Übersicht, damit der Cache geteilt wird.
  const near = useCalendarEvents(dayStart.toISOString(), addDays(dayStart, 2).toISOString());
  const ahead = useCalendarEvents(dayStart.toISOString(), addDays(dayStart, holidayLookahead).toISOString());
  const calendars = useCalendars();
  const familyCalendarIds = new Set((calendars.data ?? []).filter(calendar => calendar.type === 'SHARED').map(calendar => calendar.id));
  const events = near.data ?? [];
  const tomorrow = eventsOnDay(events, addDays(dayStart, 1));
  return {
    query: near,
    timeline: kidId ? kidTimeline({ events: eventsOnDay(events, dayStart), kidId, familyCalendarIds, now, evening }) : [],
    tomorrow: kidId ? tomorrow.filter(event => !event.allDay && !event.isPrivate && concernsKid(event, kidId, familyCalendarIds)) : [],
    holidayTomorrow: tomorrow.some(isSchoolHolidayEvent),
    holiday: holidayHint(ahead.data ?? [], now),
  };
}
