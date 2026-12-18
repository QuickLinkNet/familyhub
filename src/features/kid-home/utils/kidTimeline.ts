import type { CalendarEvent, CalendarEventMember } from '../../calendar/types/calendar';

export type TimelineState = 'past' | 'now' | 'next' | 'later';

export interface TimelineEntry {
  id: string;
  /** „08:00“ oder „Heute“ bei ganztägigen Terminen. */
  time: string;
  title: string;
  note: string | null;
  state: TimelineState;
  /** Privater Elterntermin: nur Uhrzeit und Name, nie Titel oder Ort. */
  masked: boolean;
  /** Wer fährt oder begleitet. */
  companion: CalendarEventMember | null;
}

interface TimelineInput {
  events: CalendarEvent[];
  kidId: string;
  /** Kalender der ganzen Familie, deren Termine das Kind auch sieht. */
  familyCalendarIds: ReadonlySet<string>;
  now: Date;
  /** Abends nur noch, was noch kommt. */
  evening: boolean;
}

const clock = (value: string) => {
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

/** Eigene Termine, Familientermine und private Elterntermine (maskiert). */
export const concernsKid = (event: CalendarEvent, kidId: string, familyCalendarIds: ReadonlySet<string>) =>
  event.isPrivate
    ? event.createdBy?.id !== kidId
    : event.members.some(member => member.id === kidId) || familyCalendarIds.has(event.calendar.id) || event.source === 'BIRTHDAY';

export const maskedTitle = (event: CalendarEvent) => (event.createdBy?.name ? `Termin von ${event.createdBy.name}` : 'Termin der Eltern');

function stateOf(event: CalendarEvent, now: Date): Exclude<TimelineState, 'next'> {
  const start = new Date(event.startsAt).getTime();
  const end = new Date(event.endsAt).getTime();
  if (end <= now.getTime()) return 'past';
  return start <= now.getTime() ? 'now' : 'later';
}

export function kidTimeline({ events, kidId, familyCalendarIds, now, evening }: TimelineInput): TimelineEntry[] {
  const entries = events
    .filter(event => concernsKid(event, kidId, familyCalendarIds))
    .sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.startsAt.localeCompare(b.startsAt))
    .map((event): TimelineEntry => ({
      id: event.id,
      time: event.allDay ? 'Heute' : clock(event.startsAt),
      title: event.isPrivate ? maskedTitle(event) : event.title,
      note: event.isPrivate ? 'privat' : event.location,
      state: event.allDay ? 'later' : stateOf(event, now),
      masked: event.isPrivate,
      companion: event.isPrivate
        ? (event.createdBy?.name ? { id: event.createdBy.id, name: event.createdBy.name, color: '' } : null)
        : event.members.find(member => member.id !== kidId) ?? null,
    }))
    .filter(entry => !evening || entry.state !== 'past');
  const next = entries.find(entry => entry.state === 'later' && entry.time !== 'Heute' && !entry.masked);
  return entries.map(entry => (entry === next ? { ...entry, state: 'next' } : entry));
}

/** „Als Nächstes · Papa fährt dich“: die Zeile unter dem Titel. */
export function timelineNote(entry: TimelineEntry) {
  const prefix = entry.state === 'now' ? 'Jetzt' : entry.state === 'next' ? 'Als Nächstes' : null;
  return [prefix, entry.note].filter(Boolean).join(' · ') || null;
}
