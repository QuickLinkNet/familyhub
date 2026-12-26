import { useCalendars, useCreateCalendarEvent } from '../../calendar/hooks/useCalendar';
import type { CinemaTitle } from '../types/cinema';
import { endOf } from '../utils/evening';
import { useCinemaRoom } from './useCinemaRoom';

/** Wie lange der Abend dauert: der Film oder eine Folge. */
export const eveningMinutes = (title: CinemaTitle) => title.progress?.episodeRuntime ?? title.runtime ?? (title.kind === 'movie' ? 120 : 45);

/**
 * Trägt den Abend in den Familienkalender ein. Bewusst neutral und ohne Filmtitel:
 * Den Kalender sehen auch die Kinder (Spec 24 §10).
 */
export function usePlanEvening() {
  const { members, run } = useCinemaRoom();
  const calendars = useCalendars();
  const create = useCreateCalendarEvent();
  const writable = (calendars.data ?? []).filter(calendar => calendar.isActive && calendar.writable);
  const calendar = writable.find(entry => entry.type === 'SHARED') ?? writable[0];
  const plan = (start: Date, minutes: number) => run(() => create.mutateAsync({
    calendarId: calendar.id,
    title: members.length > 1 ? 'Abend zu zweit' : 'Filmabend',
    startsAt: start.toISOString(),
    endsAt: endOf(start, minutes).toISOString(),
    allDay: false,
    memberIds: members.map(member => member.id),
  }), { success: 'Steht im Kalender, ohne Filmtitel. So bleibt es euer Geheimnis.', failure: 'Der Termin konnte nicht eingetragen werden.' });
  return { canPlan: Boolean(calendar), plan, isPending: create.isPending };
}
