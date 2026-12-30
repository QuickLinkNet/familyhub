import assert from 'node:assert/strict';
import test from 'node:test';
import { COURSES } from './golfCourses.ts';
import type { Aiming } from '../src/features/games/golf/model/aiming.ts';
import { BOOSTS, FULL } from '../src/features/games/golf/model/boost.ts';
import type { Boost } from '../src/features/games/golf/model/boost.ts';
import { TEE } from '../src/features/games/golf/model/course.ts';
import type { ItemId } from '../src/features/games/golf/model/items.ts';
import { LIMIT } from '../src/features/games/golf/model/legs.ts';
import { PuttState } from '../src/features/games/golf/model/puttState.ts';
import { Round } from '../src/features/games/golf/model/round.ts';
import { ShotState } from '../src/features/games/golf/model/shotState.ts';
import type { Stroke } from '../src/features/games/golf/model/stroke.ts';
import { EasyMeter, ProMeter } from '../src/features/games/golf/play/meter.ts';
import { bonusOf, COMBO_COINS, Streaks } from '../src/features/games/golf/play/streaks.ts';
import { count, emptyTally } from '../src/features/games/golf/play/tally.ts';
import { Tempo } from '../src/features/games/golf/play/tempo.ts';
import { thrillOf } from '../src/features/games/golf/play/thrill.ts';

const bay = COURSES.muehlenbucht, mill = COURSES.riesenmuehle, calm = { x: 0, z: 0 };
const state = (charge = FULL, course = bay, wind = calm) => { const s = new ShotState(course, TEE, wind, charge); s.aimAt(course.hole.pin.x, course.hole.pin.z); return s; };
/** So weit trägt der Driver mit voller Kraft. */
const carry = (boost: Boost) => { const s = state(); while (s.club > 0) s.nextClub(); s.setBoost(boost); s.setPower(1); return s.hit(s.stroke(0, 0)).carry; };

test('Turbo: weiter mit jeder Stufe, Spezialschläge haben ihren eigenen Flug', () => {
  const [plain, turbo, sup, tomahawk, cobra] = (['', 'turbo', 'super', 'tomahawk', 'cobra'] as const).map(carry);
  assert.ok(plain + 10 < turbo && turbo + 10 < sup, `${plain} ${turbo} ${sup}`);
  const top = (boost: Boost) => { const s = state(); s.setBoost(boost); s.setPower(1); return Math.max(...s.hit(s.stroke(0, 0)).path.map(([, y]) => y)); };
  assert.ok(top('cobra') < top('') && top('spike') > top(''), 'Cobra fliegt flach, Spike hoch');
  assert.ok(Math.abs(tomahawk - plain) < 40 && Math.abs(cobra - plain) < 40);
});

test('Turbo kostet Ladung: ohne geht er nicht, gute Treffer laden nach', () => {
  const empty = state(0);
  for (const boost of BOOSTS) assert.equal(empty.allows(boost), false, boost);
  empty.setBoost('turbo');
  assert.equal(empty.boost, '');
  const full = state(); full.setBoost('super');
  const round = new Round(bay, TEE, LIMIT); round.lie = { ...round.lie, charge: FULL };
  const stroke = full.stroke(0, 0);
  round.play(full.hit(stroke), stroke, 'perfect');
  assert.equal(round.charge, FULL - 8 + 2);
});

test('Helfer: Saft lädt, Windstille hält den Ball gerade, Zielwasser macht die Mitte breiter', () => {
  const thirsty = state(0); thirsty.setItem('saft');
  assert.ok(thirsty.allows('turbo') && !thirsty.allows('super'));
  const gale = { x: 4, z: 0 }, drift = (item: ItemId | '') => { const s = state(4, bay, gale), stroke = { ...s.stroke(0, 0), item }; s.take(stroke); const f = s.hit(stroke); return f.path[f.land][0]; };
  assert.ok(Math.abs(drift('windstille') - drift('')) > 3);
  const sharp = state(), wide = sharp.risk.perfect;
  sharp.setItem('zielwasser');
  assert.ok(sharp.risk.perfect > wide * 1.5);
});

test('Riesenmühle: mal ist der direkte Weg frei, mal steht ein Flügel davor, immer nach derselben Uhr', () => {
  const s = state(4, mill), hits = Array.from({ length: 60 }, (_, i) => !!s.hit(s.stroke(0, i * 0.4)).hit), blocked = hits.filter(Boolean).length;
  assert.ok(blocked > 4 && blocked < 30, `${blocked} von 60`);
  assert.deepEqual(hits, Array.from({ length: 60 }, (_, i) => !!s.hit(s.stroke(0, i * 0.4)).hit));
});

/** Läuft in Bildern von 1/60 s, bis `done` zutrifft. */
function until(meter: ProMeter, aiming: Aiming, done: () => boolean): void { for (let i = 0; i < 2000 && !done(); i++) meter.tick(1 / 60, aiming); assert.ok(done()); }

test('Profi-Schwung: Start, Kraft, Treffen', () => {
  const s = state(), pro = new ProMeter();
  pro.tick(1 / 60, s);
  assert.equal(pro.tap(s), null);
  until(pro, s, () => pro.at > 0.6);
  assert.equal(pro.tap(s), null);
  assert.ok(Math.abs(s.shot.power - pro.at) < 0.01, 'die getippte Kraft gilt');
  assert.equal(pro.tap(s), null, 'gleich noch einmal getippt ist kein Treffer');
  until(pro, s, () => pro.at < 0.005);
  assert.ok(Math.abs(pro.tap(s)!.miss) < 0.1);
});

test('Profi-Schwung verpasst: von vorn, die geplante Kraft bleibt', () => {
  const s = state(), pro = new ProMeter(), { power } = s.shot;
  pro.tick(1 / 60, s); pro.tap(s);
  until(pro, s, () => pro.at > 0.3);
  pro.tap(s);
  let alive = true;
  for (let i = 0; i < 2000 && alive; i++) alive = pro.tick(1 / 60, s);
  assert.deepEqual([alive, pro.beat, pro.at], [false, 'idle', 0]);
  assert.ok(Math.abs(s.shot.power - power) < 0.01);
});

test('einfacher Schwung: in der Mitte getippt sitzt genau', () => {
  const s = state(), easy = new EasyMeter();
  assert.equal(easy.tap(s).miss, 0);
  for (let i = 0; i < 20; i++) easy.tick(1 / 60, s);
  assert.notEqual(easy.tap(s).miss, 0);
});

/** Größter Abstand der Flugbahn von der geraden Linie zum Ziel, rechts davon positiv. */
function bow({ flight, target }: ShotState): number {
  const far = Math.hypot(target.x, target.z), sides = flight.path.slice(0, flight.land).map(([x, , z]) => (z * target.x - x * target.z) / far);
  return sides.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
}

test('Kurven: fliegen links oder rechts herum und kommen trotzdem am Ziel an', () => {
  for (const [boost, side] of [['links', -1], ['rechts', 1]] as const) {
    const s = state(4, mill, { x: 0, z: 0 }), { pin } = mill.hole;
    s.setBoost(boost); s.aimAt(pin.x, pin.z);
    assert.ok(Math.hypot(s.target.x - pin.x, s.target.z - pin.z) < 1.5, boost);
    assert.ok(bow(s) * side > 12, `${boost}: ${bow(s)}`);
    const { x, z } = s.target;
    s.turn(0.05);
    assert.ok(Math.hypot(s.target.x - x, s.target.z - z) < 12, 'fein drehen springt nicht');
  }
});

test('Kurve rechts herum kommt immer an den Flügeln der Riesenmühle vorbei', () => {
  const s = state(4, mill, { x: 0, z: 0 }), { pin } = mill.hole;
  s.setBoost('rechts'); s.aimAt(pin.x, pin.z);
  assert.equal(Array.from({ length: 60 }, (_, i) => s.hit(s.stroke(0, i * 0.4)).hit).filter(Boolean).length, 0);
});

test('Power-Drall: der Ball springt weit zurück, am Drall lässt sich einstellen, wie weit', () => {
  const back = (top: number) => { const s = state(4, bay, { x: 0, z: 0 }); s.setBoost('drall'); s.setSpin(top, 0); s.aimAt(-41, -84); const { path, land, rest } = s.flight; return Math.hypot(path[land][0], path[land][2]) - Math.hypot(rest.x, rest.z); };
  assert.ok(back(0) > 2, `${back(0)}`);
  assert.ok(back(-1) > back(0) + 2 && back(0) > back(1) + 2);
});

test('Eisschuss: rutscht über das Wasser, wo der Ball sonst untergeht', () => {
  const run = (boost: Boost) => { const s = state(4, COURSES.ballonkueste, { x: 0, z: 0 }), { pin } = COURSES.ballonkueste.hole; if (boost) s.setBoost(boost); s.aimAt(pin.x, pin.z); return s.flight; };
  assert.equal(run('').rest.ground, 'water');
  const slid = run('eis');
  assert.notEqual(slid.rest.ground, 'water');
  assert.ok(slid.bounces[0].ground === 'ice' && slid.path.every(([, y]) => y >= 0));
  assert.equal(count(emptyTally(), { stroke: { boost: 'eis' } as Stroke, flight: slid, grade: 'good', putting: false, run: 0, bare: false, feat: null }).ice, 1);
});

test('Eisschuss mitten auf dem Meer: ist der Schwung weg, versinkt der Ball', () => {
  const s = state(4, COURSES.ballonkueste, { x: 0, z: 0 });
  s.setBoost('eis');
  const sunk = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map((power) => { s.setPower(power); return s.flight; }).filter((f) => f.rest.ground === 'water');
  assert.ok(sunk.length > 0);
  for (const f of sunk) assert.equal(f.bounces.at(-1)!.ground, 'water');
});

test('Perfekt-Serie: zählt je Person, ein schwächerer Treffer beendet sie, höchstens fünf Münzen', () => {
  const streaks = new Streaks();
  assert.deepEqual([streaks.add('a', 'perfect'), streaks.add('b', 'perfect'), streaks.add('a', 'perfect'), streaks.add('a', 'good'), streaks.add('a', 'perfect')], [1, 1, 2, 0, 1]);
  assert.equal(streaks.of('b'), 1);
  assert.deepEqual([0, 1, 2, 3, 9].map(bonusOf), [0, 0, 2, 3, COMBO_COINS]);
  const f = state().flight, tally = [1, 2, 3].reduce((t, run) => count(t, { stroke: { boost: '' } as Stroke, flight: f, grade: 'perfect', putting: false, run, bare: false, feat: null }), emptyTally());
  assert.deepEqual([tally.perfect, tally.combo, tally.bonus], [3, 3, 5]);
});

test('Spannung am Loch: nur bei Bällen, die reingehen oder knapp vorbeirollen', () => {
  const putt = new PuttState(bay, { x: bay.hole.pin.x + 6, z: bay.hole.pin.z }), thrill = thrillOf(putt.flight, bay.hole.pin)!;
  assert.ok(putt.flight.holed && thrill.from > 0 && thrill.to > thrill.from && thrill.speed < 1);
  const short = new PuttState(bay, { x: bay.hole.pin.x + 1, z: bay.hole.pin.z });
  assert.equal(thrillOf(short.flight, bay.hole.pin), null);
  assert.equal(thrillOf(state().flight, { x: 500, z: 500 }), null);
});

test('Zeitlupe: hält an, läuft weich wieder an und verliert danach nichts', () => {
  const tempo = new Tempo(), run = (seconds: number) => { let sum = 0; for (let i = 0; i < seconds * 60; i++) sum += tempo.tick(1 / 60); return sum; };
  assert.ok(Math.abs(run(1) - 1) < 1e-9);
  tempo.slow(0.5, 0);
  assert.equal(run(0.5), 0);
  run(1);
  assert.ok(Math.abs(run(1) - 1) < 1e-9);
});
