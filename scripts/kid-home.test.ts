import assert from 'node:assert/strict';
import test from 'node:test';
import type { CalendarEvent } from '../src/features/calendar/types/calendar.ts';
import { holidayHint, isEvening, kidGreeting, routineRank, schoolDaysUntil, tomorrowTitle } from '../src/features/kid-home/utils/kidDay.ts';
import { presentCalendarEvent } from '../src/features/calendar/utils/privateEvent.ts';
import { kidTimeline, timelineNote } from '../src/features/kid-home/utils/kidTimeline.ts';

const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute);
const member = (id: string, name: string) => ({ id, name, color: '#6F9A7E' });
const event = (id: string, title: string, from: Date, to: Date, extra: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id, seriesId: null, calendar: { id: 'family', name: 'Familie', color: '#6F9A7E' }, title, description: null, location: null,
  startsAt: from.toISOString(), endsAt: to.toISOString(), allDay: false, isPrivate: false, createdBy: { id: 'mama', name: 'Mama' },
  members: [], createdAt: '', updatedAt: '', source: 'LOCAL', editable: false, recurrence: null, ...extra,
});

test('evening mode starts at 18:00 local time', () => {
  assert.equal(isEvening(at(18, 17, 59)), false);
  assert.equal(isEvening(at(18, 18, 0)), true);
  assert.equal(kidGreeting(at(18, 7)), 'Guten Morgen,');
  assert.equal(kidGreeting(at(18, 19, 40)), 'Gute Nacht,');
});

test('the routine of the current time of day comes first', () => {
  const evening = at(18, 19);
  const sorted = (['MORNING', 'AFTERNOON', 'EVENING'] as const).slice().sort((a, b) => routineRank(a, evening) - routineRank(b, evening));
  assert.deepEqual(sorted, ['EVENING', 'MORNING', 'AFTERNOON']);
  const morning = at(18, 7);
  assert.equal(routineRank('MORNING', morning) < routineRank('EVENING', morning), true);
});

test('private parent events are masked: no title, no location, only the owner', () => {
  // Der Server maskiert; presentCalendarEvent vereinheitlicht den Titel und verwirft Restdetails.
  const secret = presentCalendarEvent(event('p', 'Geheimes Geschenk kaufen', at(18, 17), at(18, 18), { isPrivate: true, masked: true, location: 'Innenstadt' }));
  const [entry] = kidTimeline({ events: [secret], kidId: 'kid', familyCalendarIds: new Set(), now: at(18, 10), evening: false });
  assert.equal(entry.title, 'Termin von Mama');
  assert.equal(entry.masked, true);
  assert.equal(entry.note, 'privat');
  assert.equal(JSON.stringify(entry).includes('Geschenk'), false);
  assert.equal(JSON.stringify(entry).includes('Innenstadt'), false);
});

test('the timeline shows own and family events and marks now and next', () => {
  const kid = member('kid', 'Paul');
  const events = [
    event('school', 'Schule', at(18, 8), at(18, 13), { members: [kid] }),
    event('football', 'Fußballtraining', at(18, 15, 30), at(18, 17), { members: [kid, member('papa', 'Papa')] }),
    event('sibling', 'Klavier', at(18, 16), at(18, 17), { members: [member('lina', 'Lina')], calendar: { id: 'lina', name: 'Lina', color: '' } }),
    event('dinner', 'Abendessen', at(18, 18, 30), at(18, 19)),
  ];
  const entries = kidTimeline({ events, kidId: 'kid', familyCalendarIds: new Set(['family']), now: at(18, 10, 15), evening: false });
  assert.deepEqual(entries.map(entry => [entry.id, entry.state]), [['school', 'now'], ['football', 'next'], ['dinner', 'later']]);
  assert.equal(entries[1].companion?.name, 'Papa');
  assert.equal(timelineNote(entries[0]), 'Jetzt');
});

test('in the evening only upcoming events remain', () => {
  const events = [event('school', 'Schule', at(18, 8), at(18, 13)), event('bed', 'Ab ins Bett', at(18, 19, 45), at(18, 20))];
  const entries = kidTimeline({ events, kidId: 'kid', familyCalendarIds: new Set(['family']), now: at(18, 19, 40), evening: true });
  assert.deepEqual(entries.map(entry => entry.id), ['bed']);
  assert.equal(entries[0].state, 'next');
});

test('school days count weekdays until the holidays', () => {
  assert.equal(schoolDaysUntil(at(18, 9), at(23, 0)), 3);
  const holidays = { calendar: { id: 'h', name: 'Schulferien · Musterland', color: '' }, allDay: true };
  assert.equal(holidayHint([event('h', 'Weihnachtsferien', at(23, 0), at(31, 0), holidays)], at(18, 9)), 'noch 3 Schultage bis zu den Ferien');
  assert.equal(holidayHint([event('h', 'Weihnachtsferien', at(16, 0), at(31, 0), holidays)], at(18, 9)), 'Ferien! Genieß die freie Zeit');
  assert.equal(holidayHint([], at(18, 9)), null);
});

test('tomorrow says whether there is school', () => {
  assert.deepEqual(tomorrowTitle({ now: at(18, 19), lessonDays: [1, 2, 3, 4, 5], holiday: false }), { title: 'Samstag, keine Schule', free: true });
  assert.deepEqual(tomorrowTitle({ now: at(17, 19), lessonDays: [1, 2, 3, 4, 5], holiday: false }), { title: 'Freitag, Schultag', free: false });
  assert.deepEqual(tomorrowTitle({ now: at(17, 19), lessonDays: [], holiday: false }), { title: 'Freitag', free: false });
});
