import assert from 'node:assert/strict';
import test from 'node:test';
import { magnetCatalogue } from '../src/features/planner/constants/magnetCatalogue.ts';
import type { PlannerItem, PlannerRibbon, PlannerWeek } from '../src/features/planner/types/planner.ts';
import { guessMagnet, itemFace } from '../src/features/planner/utils/guessMagnet.ts';
import { applyMoves, magnetsAt, ribbonLanes } from '../src/features/planner/utils/plannerWeek.ts';
import { softBreaks } from '../src/features/planner/utils/plannerText.ts';
import { weekDays, weekDistance, weekRange } from '../src/utils/weeks.ts';

const monday = '2026-12-14';
const item = (patch: Partial<PlannerItem>): PlannerItem => ({
  id: 'a', ref: 'a', kind: 'EVENT', date: monday, dayPart: 'AFTERNOON', time: null, endTime: null, title: 'Zoo', icon: '🦁', group: 'freizeit',
  location: null, repeat: null, surprise: false, private: false, hidden: false, done: false, editable: true, memberIds: ['paul'], ...patch,
});
const week = (magnets: PlannerItem[], ribbons: PlannerRibbon[] = []): PlannerWeek => ({ today: monday, weekStart: monday, people: [], magnets, ribbons, places: [], ownMagnets: [] });
const ribbon = (id: string, date: string, until: string): PlannerRibbon => ({ ...item({ id, ref: id, date, dayPart: null }), until });

test('Im Kasten hat jeder Magnet genau ein Bild, einen Namen und kommt nur einmal vor', () => {
  const titles = magnetCatalogue.map(magnet => magnet.title);
  assert.equal(new Set(titles).size, titles.length);
  for (const { icon, title } of magnetCatalogue) {
    assert.equal([...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(icon)].length, 1, `${title} hat kein einzelnes Bild`);
    assert.doesNotMatch(icon, /\p{L}/u, title);
    assert.ok(title.length >= 2 && title.length <= 30 && !title.includes('+'), title);
  }
  assert.deepEqual(magnetCatalogue.filter(magnet => magnet.asTask).map(magnet => magnet.group).filter(group => group !== 'aufgaben'), []);
  assert.ok(magnetCatalogue.length > 100);
});

test('Bestehende Termine bekommen ein passendes Bild', () => {
  const icon = (title: string) => guessMagnet(title).icon;
  assert.equal(icon('Zahnarzt Dr. Beispiel'), '🦷');
  assert.equal(icon('Kinderarzt'), '🩺');
  assert.equal(icon('Opa wird 70'), '🎂');
  assert.equal(icon('Fußball Training'), '⚽');
  assert.equal(icon('Elternsprechtag'), '🏫');
  assert.equal(icon('Parkplatz reservieren'), '📌');
  assert.equal(icon('Irgendwas'), '📌');
  assert.deepEqual(guessMagnet('🎡 Kirmes'), { title: 'Kirmes', icon: '🎡', group: 'termine' });
  assert.equal(guessMagnet('🎡').title, '🎡');
});

test('Verdecktes verrät nichts, gespeicherte Bilder gewinnen', () => {
  assert.deepEqual(itemFace(item({ title: 'Überraschung', icon: null, hidden: true, surprise: true })), { title: 'Überraschung', icon: '❓', group: 'feste' });
  assert.equal(itemFace(item({ title: 'Privater Termin', icon: null, hidden: true })).icon, '🔒');
  assert.equal(itemFace(item({ title: 'Zahnarzt', icon: '🎁' })).icon, '🎁');
  assert.equal(itemFace(item({ kind: 'TASK', title: 'Irgendwas', icon: null, group: null })).icon, '✅');
});

test('Umhängen: ohne Uhrzeit zählt das Feld, mit Uhrzeit nur der Tag', () => {
  const free = item({});
  const timed = item({ id: 'b', ref: 'b', time: '16:00' });
  const cell = { date: '2026-12-16', part: 'MORNING' as const };
  const after = applyMoves(week([free, timed]), [{ id: 'a', kind: 'move', item: free, cell }, { id: 'b', kind: 'move', item: timed, cell }]);
  assert.deepEqual(magnetsAt(after.magnets, cell).map(entry => entry.id), ['a']);
  assert.deepEqual(magnetsAt(after.magnets, { ...cell, part: 'AFTERNOON' }).map(entry => entry.id), ['b']);
});

test('Abnehmen: nur ein Tag oder ab diesem Tag immer', () => {
  const days = ['2026-12-14', '2026-12-15', '2026-12-16'].map(date => item({ id: `s::${date}`, ref: 's', date, repeat: 'DAILY' }));
  const left = (always: boolean) => applyMoves(week(days), [{ id: days[1].id, kind: 'remove', item: days[1], always }]).magnets.map(entry => entry.date);
  assert.deepEqual(left(false), ['2026-12-14', '2026-12-16']);
  assert.deepEqual(left(true), ['2026-12-14']);
});

test('Bänder füllen jede Zeile genau über sieben Tage', () => {
  const days = weekDays(monday);
  const lanes = ribbonLanes([ribbon('ferien', '2026-12-10', '2027-01-06'), ribbon('feier', monday, monday), ribbon('reise', '2026-12-18', '2026-12-22')], days);
  assert.equal(lanes.length, 2);
  for (const lane of lanes) assert.equal(lane.reduce((sum, slot) => sum + slot.span, 0), 7);
  assert.deepEqual(lanes[1].map(slot => [slot.ribbon?.id ?? null, slot.span]), [['feier', 1], [null, 3], ['reise', 3]]);
});

test('Wochen heißen so, wie man sie nennt', () => {
  assert.equal(weekRange(monday), '14. bis 20. Dezember');
  assert.equal(weekRange('2026-12-28'), '28. Dezember bis 3. Januar');
  assert.deepEqual(['2026-12-07', monday, '2026-12-21', '2027-01-04', '2026-11-23'].map(start => weekDistance(start, '2026-12-16')), ['Letzte Woche', 'Diese Woche', 'Nächste Woche', 'In 3 Wochen', 'Vor 3 Wochen']);
  assert.deepEqual(weekDays('2026-03-23').at(-1), '2026-03-29');
});

test('Trennstellen ändern nur die Anzeige', () => {
  for (const { title } of magnetCatalogue) assert.equal(softBreaks(title).replaceAll('\u00AD', ''), title);
  assert.equal(softBreaks('Musikunterricht'), 'Musik\u00ADunterricht');
  assert.equal(softBreaks('Zahnarzt'), 'Zahn\u00ADarzt');
});
