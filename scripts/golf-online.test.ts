import assert from 'node:assert/strict';
import test from 'node:test';
import type { Lie, Stroke } from '../src/features/games/golf/model/stroke.ts';
import { playerOf } from '../src/features/games/golf/play/referee.ts';
import type { Player } from '../src/features/games/golf/play/referee.ts';
import { OnlineReferee } from '../src/features/games/golf/online/onlineReferee.ts';
import type { Report } from '../src/features/games/golf/online/onlineReferee.ts';
import type { GolfView, Move } from '../src/features/games/golf/online/types.ts';

const stroke: Stroke = { aim: 0, power: 0.5, club: 1, top: 0, side: 0, miss: 0, boost: '', item: '', at: 0 };
const lie = (strokes: number, x = 0, more: Partial<Lie> = {}): Lie => ({ x, z: -50, strokes, over: false, holed: false, careful: false, charge: 5, far: 30, ...more });
const players: Player[] = ['a', 'b'].map((id) => playerOf(id, id, 'jonas', id === 'a'));
const move = (n: number, seat: number): Move => ({ n, leg: 0, seat, stroke, lie: lie(Math.ceil(n / 2), n) });
/** Stand nach `moves` Schlägen, abwechselnd, Platz 0 beginnt. */
function view(moves: number, more: Partial<GolfView> = {}): GolfView {
  const all = Array.from({ length: moves }, (_, i) => move(i + 1, i % 2));
  const last = (seat: number) => all.filter((m) => m.seat === seat).at(-1)?.lie ?? lie(0);
  return { mode: 'stroke', holes: ['riesenmuehle', 'ballonkueste', 'muehlenbucht'], leg: 0, from: 0, card: [], last: null, emotes: [], wears: [{}, {}], order: ['a', 'b'], turnId: 'ab'[moves % 2], moves, finished: false, game: 7, looks: ['jonas', 'lina'], chosen: [true, true], wind: { x: 1, z: 0 }, lies: [last(0), last(1)], recent: all.slice(-4), ...more };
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

test('Grüße: jeder kommt genau einmal an, alte und eigene nicht', () => {
  const hello = (n: number, seat: number) => ({ n, seat, emote: 'winken' as const }), sent: string[] = [];
  const r = new OnlineReferee(view(1, { emotes: [hello(1, 1)] }), players, () => {}, (emote) => sent.push(emote));
  assert.deepEqual(r.greetings(), [], 'von vor dem Einsteigen');
  r.update(view(1, { emotes: [hello(1, 1), hello(2, 0), hello(3, 1)] }), players);
  assert.deepEqual(r.greetings().map(({ n }) => n), [3]);
  r.update(view(2, { emotes: [hello(2, 0), hello(3, 1)] }), players);
  assert.deepEqual(r.greetings(), []);
  assert.equal(r.next(), 1, 'der Schlag von drüben kommt trotzdem an');
  r.greet('lachen');
  assert.deepEqual(sent, ['lachen']);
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

/** Beide Bälle auf der ersten Bahn im Loch, der Server ist schon auf der zweiten. */
const cup = (strokes: number) => lie(strokes, 9, { over: true, holed: true, far: 0 });
const result = (strokes: number) => ({ strokes, holed: true, far: 0 });
const second = (more: Partial<GolfView> = {}): GolfView => ({ ...view(0), leg: 1, from: 4, moves: 4, turnId: 'a', wind: { x: 0, z: 3 }, card: [[result(2), result(2)]], last: [cup(2), cup(2)], lies: [lie(0), lie(0)],
  recent: [{ n: 3, leg: 0, seat: 0, stroke, lie: cup(2) }, { n: 4, leg: 0, seat: 1, stroke, lie: cup(2) }], ...more });

test('nächste Bahn: erst das Ende dieser Bahn zeigen, weiter geht es auf Tippen', () => {
  const { r } = setup(3);
  r.update(second(), players);
  assert.deepEqual([r.leg, r.wind.x, r.next()], [0, 1, 1]);
  assert.equal(r.incoming()?.lie.holed, true);
  assert.deepEqual([r.next(), r.leg, r.card.length], ['done', 0, 1]);
  r.advance();
  assert.deepEqual([r.leg, r.wind.z, r.next(), r.lies[1].strokes, r.lies[0].charge], [1, 3, 0, 0, 5]);
});

test('beim Zwischenstand getrödelt: die Schläge der anderen auf der neuen Bahn laufen nach', () => {
  const { r } = setup(3);
  r.update(second(), players); r.incoming();
  const first: Move = { n: 5, leg: 1, seat: 0, stroke, lie: lie(1, 44) };
  r.update(second({ moves: 5, turnId: 'b', lies: [first.lie, lie(0)], recent: [...second().recent, first] }), players);
  assert.equal(r.next(), 'done', 'die alte Bahn bleibt stehen');
  assert.equal(r.incoming(), null);
  r.advance();
  assert.deepEqual([r.next(), r.incoming()?.lie.x, r.next()], [0, 44, 1]);
});

test('das Ende der Bahn verpasst: Ergebnis vom Server, dann weiter', () => {
  const { r } = setup(1);
  r.update(second({ recent: [second().recent[1]] }), players);
  assert.deepEqual([r.next(), r.lies[0].holed, r.lies[1].holed], ['done', true, true]);
});

test('zwei Bahnen verpasst: gleich dorthin, wo die anderen sind', () => {
  const { r } = setup(1);
  r.update(second({ leg: 2, moves: 9, from: 8, recent: [] }), players);
  assert.deepEqual([r.leg, r.next()], [2, 0]);
});

test('Antwort verloren, Schlag gezählt: der letzte Schlag der Bahn geht nicht verloren', () => {
  const { r } = setup(3);
  r.struck(1, stroke, cup(2));
  r.reject(second());
  assert.deepEqual([r.leg, r.next()], [0, 'done']);
});
