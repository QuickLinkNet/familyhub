import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addNumbers, addsPerRound, canAdd, crossOut, findLink, findPair, isCleared, isLost, makeBoard, nextRound, numberSizes,
  playPair, readNumberSave, settle, startGame, totalPoints, type NumberGame, type NumberSize
} from '../src/features/games/arcade/numberMatch.ts';

const sizes = Object.keys(numberSizes) as NumberSize[];
const seeded = (seed: number) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const game = (cells: number[], extra: Partial<NumberGame> = {}): NumberGame => ({ ...startGame('small', seeded(1)), cells, ...extra });
const joins = (cells: number[], columns: number, a: number, b: number) => findLink(cells, columns, a, b) !== null;

test('gleiche Zahlen und Zehnerpaare passen, andere nicht', () => {
  assert.ok(joins([7, 7], 9, 0, 1));
  assert.ok(joins([6, 4], 9, 0, 1));
  assert.ok(!joins([6, 5], 9, 0, 1));
  assert.ok(!joins([6, 6], 9, 1, 1));
});

test('Paare gehen waagerecht, senkrecht und in beide Schrägen', () => {
  const cells = [1, 2, 3, 4, 1, 6, 3, 8, 1];
  assert.ok(joins(cells, 3, 0, 4));
  assert.ok(joins(cells, 3, 4, 8));
  assert.ok(joins([9, 2, 3, 1, 5, 6], 3, 0, 3));
  assert.ok(joins([1, 2, 3, 4, 3, 6], 3, 2, 4));
});

test('dazwischen darf nur Durchgestrichenes stehen', () => {
  assert.ok(!joins([3, 5, 7], 3, 0, 2));
  assert.deepEqual(findLink([3, -5, 7], 3, 0, 2), { from: 0, to: 2, wrap: false, gap: 1 });
  assert.ok(!joins([8, 1, 1, 1, 4, 1, 1, 1, 2], 3, 0, 8));
  assert.ok(joins([8, 1, 1, 1, -4, 1, 1, 1, 2], 3, 0, 8));
});

test('das Reihenende passt zum Anfang der nächsten Reihe, eine Schräge springt nicht über den Rand', () => {
  assert.deepEqual(findLink([1, 2, 6, 4, 5, 3], 3, 2, 3), { from: 2, to: 3, wrap: true, gap: 0 });
  assert.equal(findLink([1, 6, -2, -5, 4, 3], 3, 1, 4)?.wrap, false);
  assert.equal(findLink([6, -1, -2, -5, 3, 4], 3, 0, 5), null);
  assert.ok(!joins([1, 2, 3, 4, 5, 6, 3, 8, 9], 3, 2, 6 + 2));
  assert.ok(!joins([1, 2, 5, 1, 3, 1, 5, 8, 9], 3, 2, 6));
});

test('leere Reihen verschwinden und alles darunter rückt auf', () => {
  assert.deepEqual(crossOut([4, -2, 4, 1, 2, 3], 3, [0, 2]), { cells: [1, 2, 3], removedRows: [0] });
  assert.deepEqual(crossOut([1, 2, 3, 5, 5], 3, [3, 4]), { cells: [1, 2, 3], removedRows: [1] });
});

test('jedes Feld geht ohne Plus auf', () => {
  for (const size of sizes) for (let seed = 1; seed <= 60; seed++) {
    const { columns, rows, highest } = numberSizes[size];
    const { cells, solution } = makeBoard(size, seeded(seed));
    assert.equal(cells.length, columns * rows);
    assert.ok(cells.every(value => value >= 1 && value <= highest));
    let current: NumberGame = { ...startGame(size, seeded(seed)), cells };
    for (const [from, to] of solution) {
      const played = playPair(current, from, to);
      assert.ok(played, `${size} ${seed}`);
      current = played.game;
    }
    assert.ok(isCleared(current));
    assert.equal(current.adds, addsPerRound);
  }
});

test('Punkte: 1 nah, 4 weit, 10 je Reihe, 150 für das ganze Feld', () => {
  const near = playPair(game([2, 2, 1, 3, 4, 1]), 0, 1);
  assert.equal(near?.gain, 1);
  assert.equal(playPair(game([2, -1, 2, 3, 4, 1]), 0, 2)?.gain, 4);
  assert.equal(playPair(game([2, 2, -1, -1, -1, 3, 4]), 0, 1)?.gain, 11);
  assert.equal(playPair(game([2, 2]), 0, 1)?.gain, 161);
  assert.equal(playPair(game([2, 3]), 0, 1), null);
});

test('zu zweit wechselt die Person nur nach einem Treffer', () => {
  const first = playPair(game([2, 2, 4, 4, 1]), 0, 1, true);
  assert.deepEqual([first?.game.points, first?.game.turn], [[1, 0], 1]);
  const second = playPair(first!.game, 2, 3, true);
  assert.deepEqual([second?.game.points, second?.game.turn], [[1, 1], 0]);
  assert.equal(totalPoints(second!.game), 2);
});

test('das Plus schreibt die übrigen Zahlen unten an und ist begrenzt', () => {
  let current = game([1, -2, 3], { adds: 1 });
  current = addNumbers(current);
  assert.deepEqual([current.cells, current.adds], [[1, -2, 3, 1, 3], 0]);
  assert.equal(addNumbers(current), current);
  const crowd = game(Array.from({ length: 92 }, () => 1));
  assert.equal(canAdd(crowd), false);
});

test('das Spiel endet erst ohne Paar und ohne Plus', () => {
  assert.equal(isLost(game([1, 2, 3])), false);
  assert.equal(isLost(game([1, 2, 3], { adds: 0 })), true);
  assert.equal(isLost(game([1, 1, 3], { adds: 0 })), false);
  assert.equal(findPair([1, 2, 3], 5), null);
});

test('die nächste Runde behält die Punkte und füllt die Hilfen auf', () => {
  const next = nextRound(game([], { round: 2, points: [170, 20], adds: 1, tips: 0 }), seeded(4));
  assert.deepEqual([next.round, next.points, next.adds, next.tips, next.cells.length], [3, [170, 20], 5, 5, 20]);
});

test('der Spielstand übersteht kaputte Einträge', () => {
  const save = settle({ ...readNumberSave(null), size: 'large', games: { large: startGame('large', seeded(2)) } }, game([1], { size: 'large', points: [30, 5] }));
  assert.deepEqual(readNumberSave(JSON.stringify(save)), save);
  assert.equal(save.best.large, 35);
  assert.equal(settle(save, game([1], { size: 'large' })).best.large, 35);
  assert.equal(readNumberSave('{kaputt').size, null);
  const broken = readNumberSave(JSON.stringify({ size: 'riesig', best: { small: -4 }, games: { small: { ...startGame('small', seeded(3)), cells: [0, 99] } } }));
  assert.deepEqual(broken, readNumberSave(null));
});
