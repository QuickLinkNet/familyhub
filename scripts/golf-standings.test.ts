import assert from 'node:assert/strict';
import test from 'node:test';
import { readGolfSave, recordOf, withRecord } from '../src/features/games/golf/golfSave.ts';
import { HOLE_IDS } from '../src/features/games/golf/model/holes/index.ts';
import { legsOf, readSetup, setupText } from '../src/features/games/golf/model/legs.ts';
import type { Setup } from '../src/features/games/golf/model/legs.ts';
import { legName, resultText, scoreText, standings, winnerTitle } from '../src/features/games/golf/model/standings.ts';

const hit = (strokes: number, holed = true) => ({ strokes, holed, far: holed ? 0 : 20 });
const near = (far: number) => ({ strokes: 1, holed: far === 0, far });
const bay: Setup = { mode: 'stroke', holes: ['muehlenbucht'] }, all: Setup = { mode: 'stroke', holes: HOLE_IDS }, spots: Setup = { mode: 'near', holes: ['ballonkueste'] };

test('wenige Schläge vorn, Gleichstand teilt sich den Platz, aufgehoben ist hinten', () => {
  assert.deepEqual(standings('stroke', [[hit(5), hit(3), hit(10, false), hit(3)]]).map((s) => [s.seat, s.place]), [[1, 1], [3, 1], [0, 3], [2, 4]]);
});

test('mehrere Bahnen zählen zusammen, aufgehoben kostet einen Schlag mehr als erlaubt', () => {
  assert.deepEqual(standings('stroke', [[hit(3), hit(4)], [hit(10, false), hit(5)]]).map((s) => [s.seat, s.total]), [[1, 9], [0, 14]]);
});

test('Nah ran: kleinster Abstand vorn, über alle Bälle', () => {
  assert.deepEqual(standings('near', [[near(4.5), near(0)], [near(1.25), near(40)]]).map((s) => [s.seat, s.total]), [[0, 5.75], [1, 40]]);
});

test('Ergebnis in Worten', () => {
  const one = (strokes: number) => scoreText('stroke', ['muehlenbucht'], [hit(strokes)]);
  assert.deepEqual([one(1), one(4), one(6)], ['1 Schlag, 3 unter Par', '4 Schläge, genau Par', '6 Schläge, 2 über Par']);
  assert.equal(scoreText('stroke', HOLE_IDS, [hit(3), hit(5), hit(3)]), '11 Schläge, 1 unter Par');
  assert.equal(scoreText('near', ['ballonkueste', 'ballonkueste'], [near(3.21), near(6)]), 'zusammen 9,2 m');
  assert.deepEqual([resultText('stroke', hit(10, false)), resultText('near', near(3.21))], ['aufgehoben', '3,2 m']);
  assert.deepEqual([setupText(all), setupText(bay), setupText(spots)], ['Alle drei Bahnen', 'Bahn 3, Mühlenbucht', 'Nah ran: Bahn 2, Ballonküste']);
  assert.deepEqual([legName(legsOf(all), 1), legName(legsOf(spots), 1)], ['Bahn 2, Ballonküste', 'Ball 2']);
});

test('Überschrift am Ende: Sieg, Niederlage, Gleichstand und niemand im Loch', () => {
  const names = ['Miriam', 'Jonas', 'Paul'];
  const title = (strokes: number[], mine = 0, holed = true) => winnerTitle('stroke', standings('stroke', [strokes.map((n) => hit(n, holed))]), names, mine);
  assert.equal(title([3, 4, 5]), 'Du gewinnst!');
  assert.equal(title([3, 4, 5], 1), 'Miriam gewinnt!');
  assert.equal(title([4, 3, 3]), 'Gleichstand: Jonas & Paul');
  assert.equal(title([10, 10, 10], 0, false), 'Stark durchgehalten!');
});

test('Spielstand: Rekord je Bahn und Spielart, wird nur besser, Unbrauchbares fällt weg', () => {
  const start = readGolfSave({ who: 'paul', best: {} });
  assert.equal(recordOf(start, bay), null);
  const five = withRecord(start, bay, 5);
  assert.deepEqual([recordOf(five, bay), recordOf(five, all), recordOf(five, spots)], [5, null, null]);
  assert.equal(withRecord(five, bay, 6), five);
  assert.equal(recordOf(withRecord(five, bay, 3), bay), 3);
  const close = withRecord(withRecord(five, spots, 12.34), spots, 20);
  assert.equal(recordOf(close, spots), 12.34);
  assert.equal(recordOf(withRecord(five, all, 11), all), 11);
  assert.deepEqual(readGolfSave({ ...withRecord(five, bay, 1), savedAt: 5 }).best, { muehlenbucht: 10 }, 'gleiche Punkte wie in der ersten Fassung');
  assert.deepEqual(readGolfSave({ who: 'toString', best: { muehlenbucht: 'viel', drachenbucht: 4 }, setup: { mode: 'x', holes: ['drachenbucht'] } }), { who: null, setup: bay, help: true, best: {} });
  assert.deepEqual(readGolfSave({}), { who: null, setup: bay, help: true, best: {} });
  assert.equal(readGolfSave({ help: false }).help, false, 'Zielhilfe bleibt, wie sie eingestellt ist');
  assert.deepEqual(readSetup({ mode: 'near', holes: HOLE_IDS }), { mode: 'near', holes: HOLE_IDS });
});
