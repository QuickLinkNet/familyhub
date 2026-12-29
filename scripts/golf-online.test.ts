import assert from 'node:assert/strict';
import test from 'node:test';
import type { Lie, Stroke } from '../src/features/games/golf/model/stroke.ts';
import { playerOf } from '../src/features/games/golf/play/referee.ts';
import type { Player } from '../src/features/games/golf/play/referee.ts';
import { OnlineReferee } from '../src/features/games/golf/online/onlineReferee.ts';
import type { Report } from '../src/features/games/golf/online/onlineReferee.ts';
import type { GolfView, Move } from '../src/features/games/golf/online/types.ts';

const stroke: Stroke = { aim: 0, power: 0.5, club: 1, top: 0, side: 0, miss: 0 };
const lie = (strokes: number, x = 0): Lie => ({ x, z: -50, strokes, over: false, holed: false, careful: false });
const players: Player[] = ['a', 'b'].map((id) => playerOf(id, id, 'jonas', id === 'a'));
const move = (n: number, seat: number): Move => ({ n, seat, stroke, lie: lie(Math.ceil(n / 2), n) });
/** Stand nach `moves` Schlägen, abwechselnd, Platz 0 beginnt. */
function view(moves: number, more: Partial<GolfView> = {}): GolfView {
  const all = Array.from({ length: moves }, (_, i) => move(i + 1, i % 2));
  const last = (seat: number) => all.filter((m) => m.seat === seat).at(-1)?.lie ?? lie(0);
  return { order: ['a', 'b'], turnId: 'ab'[moves % 2], moves, finished: false, game: 7, looks: ['jonas', 'lina'], chosen: [true, true], wind: { x: 1, z: 0 }, lies: [last(0), last(1)], recent: all.slice(-4), ...more };
}
function setup(moves: number) {
  const sent: Report[] = [];
  return { sent, r: new OnlineReferee(view(moves), players, (s) => sent.push(s)) };
}

test('eigener Schlag: erst wenn der Server zählt, ist der Nächste dran', () => {
  const { r, sent } = setup(0);
  assert.equal(r.next(), 0);
  r.struck(0, stroke, lie(1, 1));
  assert.equal(sent[0].n, 1);
  assert.equal(r.next(), null);
  r.update(view(0), players);
  assert.equal(r.next(), null, 'alte Antwort ändert nichts');
  assert.equal(r.lies[0].x, 1);
  r.update(view(1), players);
  assert.equal(r.next(), 1);
  assert.equal(r.incoming(), null, 'der eigene Schlag wird nicht noch einmal gezeigt');
});

test('Schläge der anderen kommen der Reihe nach', () => {
  const { r } = setup(1);
  r.update(view(2), players);
  assert.equal(r.next(), 1);
  assert.equal(r.incoming()?.lie.x, 2);
  assert.equal(r.next(), 0);
  assert.equal(r.incoming(), null);
});

test('kurz weg: verpasste Schläge laufen nacheinander nach', () => {
  const { r } = setup(1);
  r.update(view(4), players);
  assert.deepEqual([r.next(), r.incoming()?.lie.x, r.next(), r.incoming()?.lie.x, r.next(), r.incoming()?.lie.x, r.next()], [1, 2, 0, 3, 1, 4, 0]);
});

test('lange weg: der Stand vom Server gilt, ohne alles nachzuspielen', () => {
  const { r } = setup(1);
  r.update(view(8), players);
  assert.equal(r.incoming(), null);
  assert.equal(r.next(), 0);
  assert.equal(r.lies[1].x, 8);
});

test('abgelehnter Schlag: zurück auf den Stand vom Server', () => {
  const { r } = setup(2);
  r.struck(0, stroke, lie(2, 99));
  r.update(view(4), players);
  r.reject();
  assert.equal(r.next(), 0);
  assert.equal(r.lies[0].x, 3);
});

test('Nochmal: neue Runde beginnt von vorn, auch mitten im Warten', () => {
  const { r } = setup(3);
  r.struck(1, stroke, lie(2, 5));
  r.update(view(0, { game: 8 }), players);
  assert.equal(r.game, 8);
  assert.equal(r.next(), 0);
  assert.equal(r.lies[1].strokes, 0);
});

test('Ende: letzter Schlag wird noch gezeigt, dann ist Schluss', () => {
  const { r } = setup(3);
  r.update(view(4, { finished: true, turnId: null }), players);
  assert.equal(r.next(), 1);
  assert.ok(r.incoming());
  assert.equal(r.next(), 'done');
});
