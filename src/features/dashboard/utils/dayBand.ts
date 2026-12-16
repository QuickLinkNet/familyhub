import type { CalendarEvent } from '../../calendar/types/calendar';
import { packRows } from '../../calendar/utils/eventTiming';

export interface BandPerson { id: string; name: string; color: string }
export interface BandItem { event: CalendarEvent; start: number; end: number; row: number }
export interface BandLane { person: BandPerson | null; items: BandItem[]; rows: number }

const hourOf = (value: string, dayStart: Date) => Math.min(24, Math.max(0, (new Date(value).getTime() - dayStart.getTime()) / 3_600_000));

/** So viele Stunden Breite braucht ein Titel ungefähr, damit er lesbar bleibt. */
export const labelHours = (title: string, hourWidth: number) => Math.min(4, (22 + title.length * 7.6) / hourWidth);

/** Zeitfenster 7–21 Uhr, wächst mit dem ersten und letzten Termin. */
export function bandRange(events: CalendarEvent[], dayStart: Date) {
  const start = Math.min(7, ...events.map(event => Math.floor(hourOf(event.startsAt, dayStart))));
  const end = Math.max(21, ...events.map(event => Math.ceil(hourOf(event.endsAt, dayStart))));
  return { start, end };
}

/** Eine Spur je Person, Termine ohne Teilnehmer stehen oben bei „Alle“. Überlappungen rücken in eine weitere Zeile. */
export function bandLanes(events: CalendarEvent[], people: BandPerson[], dayStart: Date, now: Date, hourWidth: number): BandLane[] {
  const known = new Set(people.map(person => person.id));
  const lane = (person: BandPerson | null, own: CalendarEvent[]): BandLane => {
    const items = packRows(own.map(event => ({ event, start: hourOf(event.startsAt, dayStart), end: hourOf(event.endsAt, dayStart) })), item => (new Date(item.event.endsAt) <= now ? 1 : labelHours(item.event.title, hourWidth)));
    return { person, items, rows: Math.max(1, ...items.map(item => item.row + 1)) };
  };
  const shared = events.filter(event => !event.members.some(member => known.has(member.id)));
  const lanes = people.map(person => lane(person, events.filter(event => event.members.some(member => member.id === person.id))));
  return shared.length ? [lane(null, shared), ...lanes] : lanes;
}
