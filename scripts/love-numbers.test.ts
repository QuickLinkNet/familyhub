import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  couplesLeft, couplesOf, findCouple, heartsOf, isLoveDone, isStuck, keepLove, loveKey, loveSizeNames, loveSizes, loveTargets,
  missOf, mixLove, nextLove, playCouple, readLoveSave, startLove, type LoveGame
} from '../src/features/games/arcade/loveNumbers.ts';

const seeded = (seed: number) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
/** Feld aus Zahlen je Spalte, von unten nach oben. */
function field(target: LoveGame['target'], numbers: number[][], extra: Partial<LoveGame> = {}): LoveGame {
  let tile = 0;
  return { ...startLove(target, 'small', seeded(1)), values: numbers.flat(), columns: numbers.map(column => column.map(() => tile++)), ...extra };
}
const numbers = ({ values, columns }: LoveGame) => columns.map(column => column.map(tile => values[tile]));

test('ein Paar ergibt das Ziel und liegt nebeneinander oder übereinander', () => {
  const game = field(6, [[2, 1, 5], [4, 3], [3, 2]]);
  assert.equal(missOf(game, 0, 3), null);
  assert.equal(missOf(game, 2, 1), null);
  assert.equal(missOf(game, 0, 1), 'sum');
  assert.equal(missOf(game, 4, 5), 'apart', 'schräg zählt nicht');
  assert.equal(missOf(field(6, [[3], [3]]), 0, 0), 'sum', 'eine Kachel ist kein Paar');
});

test('nach einem Paar rutscht alles nach und eine leere Spalte schließt sich', () => {
  assert.deepEqual(numbers(playCouple(field(6, [[2, 1, 5], [4, 3], [3, 2]]), 0, 3)!), [[1, 5], [3], [3, 2]]);
  assert.deepEqual(numbers(playCouple(field(6, [[1], [2, 4], [5]]), 1, 2)!), [[1], [5]]);
  assert.equal(playCouple(field(6, [[1], [2, 4], [5]]), 0, 3), null);
});

test('jedes Feld ist voll, benutzt nur passende Zahlen und geht auf, auch mit blindem Tippen', () => {
  for (const target of loveTargets) for (const size of loveSizeNames) for (let seed = 1; seed <= 25; seed++) {
    const random = seeded(seed * 97 + target);
    let game = startLove(target, size, random);
    assert.equal(couplesLeft(game), loveSizes[size] ** 2 / 2);
    assert.ok(game.values.every(value => value >= 1 && value < target));
    assert.ok(findCouple(game), 'am Anfang geht immer etwas');
    while (!isLoveDone(game)) {
      if (isStuck(game)) {
        const before = couplesLeft(game);
        game = mixLove(game, random);
        assert.equal(couplesLeft(game), before);
        assert.ok(!isStuck(game), `${target} ${size} ${seed}: nach dem Mischen geht wieder etwas`);
      }
      const [a, b] = findCouple(game)!;
      game = playCouple(game, a, b)!;
    }
    assert.ok(game.mixes <= 6);
  }
});

test('Mischen behält Kacheln und Form, nur die Plätze wechseln', () => {
  const game = field(10, [[1, 2, 6], [2, 4], [8, 9, 8]]);
  const mixed = mixLove(game, seeded(5));
  assert.deepEqual(mixed.columns.map(column => column.length), [3, 2, 3]);
  assert.deepEqual([...mixed.columns.flat()].sort(), [...game.columns.flat()].sort());
  assert.equal(mixed.mixes, 1);
});

test('Herzen: drei ohne Hilfe, zwei mit einer, sonst eins, und sie werden nie weniger', () => {
  const done = field(6, [], { tips: 0, mixes: 0 });
  assert.deepEqual([0, 1, 2, 5].map(tips => heartsOf({ ...done, tips })), [3, 2, 1, 1]);
  assert.equal(heartsOf({ ...done, tips: 1, mixes: 1 }), 1);
  const best = keepLove(readLoveSave(null), done);
  assert.equal(best.hearts[loveKey(6, 'small')], 3);
  assert.equal(keepLove(best, { ...done, tips: 2 }).hearts[loveKey(6, 'small')], 3);
  assert.deepEqual(keepLove(readLoveSave(null), startLove(6, 'small', seeded(2))).hearts, {}, 'erst das leere Feld zählt');
  assert.equal(nextLove(done, seeded(3)).round, 2);
});

test('die Paare einer Zielzahl', () => {
  assert.deepEqual(couplesOf(6), [[1, 5], [2, 4], [3, 3]]);
  assert.deepEqual(couplesOf(5), [[1, 4], [2, 3]]);
});

test('der Spielstand übersteht Speichern, Kaputtes fällt weg', () => {
  const random = seeded(8);
  const start = startLove(9, 'medium', random);
  const game = playCouple(start, ...findCouple(start)!)!;
  const save = keepLove({ ...readLoveSave(null), target: 9, size: 'medium' }, game);
  const stored = (love: object) => JSON.parse(JSON.stringify({ love, best: { small: 40, [loveKey(7, 'large')]: 2, [loveKey(8, 'large')]: 9 } }));
  assert.deepEqual(readLoveSave(stored(save)), { ...save, hearts: { [loveKey(7, 'large')]: 2 } });
  const broken = (change: object) => readLoveSave(stored({ ...save, games: { [loveKey(9, 'medium')]: { ...game, ...change } } })).games;
  for (const change of [{ columns: [[0, 1, 2]] }, { columns: [[0, 0]] }, { columns: [[999, 1]] }, { columns: [[]] }, { values: [1, 2] }, { round: 0 }, { tips: -1 }]) assert.deepEqual(broken(change), {}, JSON.stringify(change));
  for (const junk of [null, 5, 'x', [], { love: null, best: null }, { love: { games: 3 } }]) assert.equal(readLoveSave(junk).target, 6);
});

test('der Server nimmt alle Rekorde von Zahlenfunken an', () => {
  const service = readFileSync('api/services/GameProgressService.php', 'utf8');
  const limit = Number(/MAX_RECORDS = (\d+)/.exec(service)?.[1]);
  assert.ok(limit >= 3 + loveTargets.length * loveSizeNames.length);
  for (const target of loveTargets) for (const size of loveSizeNames) assert.match(loveKey(target, size), /^[a-z]{1,20}$/);
});
