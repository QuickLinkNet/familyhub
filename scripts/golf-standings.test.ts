import assert from 'node:assert/strict';
import test from 'node:test';
import { readGolfSave, recordOf, withRecord } from '../src/features/games/golf/golfSave.ts';
import { scoreText, standings, winnerTitle } from '../src/features/games/golf/model/standings.ts';

const lie = (strokes: number, holed = true) => ({ x: 0, z: 0, strokes, holed, over: true, careful: false });

test('wenige Schläge vorn, Gleichstand teilt sich den Platz, aufgehoben ist hinten', () => {
  assert.deepEqual(standings([lie(5), lie(3), lie(10, false), lie(3)]).map((s) => [s.seat, s.place]), [[1, 1], [3, 1], [0, 3], [2, 4]]);
});

test('Ergebnis in Worten', () => {
  assert.deepEqual([scoreText(lie(1)), scoreText(lie(4)), scoreText(lie(6))], ['1 Schlag, 3 unter Par', '4 Schläge, genau Par', '6 Schläge, 2 über Par']);
});

test('Überschrift am Ende: Sieg, Niederlage, Gleichstand und niemand im Loch', () => {
  const names = ['Miriam', 'Jonas', 'Paul'];
  const title = (strokes: number[], mine = 0, holed = true) => winnerTitle(standings(strokes.map((n) => lie(n, holed))), names, mine);
  assert.equal(title([3, 4, 5]), 'Du gewinnst!');
  assert.equal(title([3, 4, 5], 1), 'Miriam gewinnt!');
  assert.equal(title([4, 3, 3]), 'Gleichstand: Jonas & Paul');
  assert.equal(title([10, 10, 10], 0, false), 'Stark durchgehalten!');
});

test('Spielstand: Rekord wird nur besser, Unbrauchbares fällt weg', () => {
  const start = readGolfSave({ who: 'paul', best: {} });
  assert.equal(recordOf(start), null);
  const five = withRecord(start, 5);
  assert.equal(recordOf(five), 5);
  assert.equal(withRecord(five, 6), five);
  assert.equal(recordOf(withRecord(five, 3)), 3);
  assert.deepEqual(readGolfSave({ ...withRecord(five, 1), savedAt: 5 }), { who: 'paul', best: { muehlenbucht: 10 } });
  assert.deepEqual(readGolfSave({ who: 'toString', best: { muehlenbucht: 99 } }), { who: null, best: {} });
  assert.deepEqual(readGolfSave({}), { who: null, best: {} });
});
