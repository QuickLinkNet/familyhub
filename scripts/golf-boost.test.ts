import assert from 'node:assert/strict';
import test from 'node:test';
import { COURSES } from './golfCourses.ts';
import type { Aiming } from '../src/features/games/golf/model/aiming.ts';
import { BOOSTS, FULL } from '../src/features/games/golf/model/boost.ts';
import type { Boost } from '../src/features/games/golf/model/boost.ts';
import { TEE } from '../src/features/games/golf/model/course.ts';
import type { ItemId } from '../src/features/games/golf/model/items.ts';
import { LIMIT } from '../src/features/games/golf/model/legs.ts';
import { Round } from '../src/features/games/golf/model/round.ts';
import { ShotState } from '../src/features/games/golf/model/shotState.ts';
import { EasyMeter, ProMeter } from '../src/features/games/golf/play/meter.ts';

const bay = COURSES.muehlenbucht, mill = COURSES.riesenmuehle, calm = { x: 0, z: 0 };
const state = (charge = FULL, course = bay, wind = calm) => { const s = new ShotState(course, TEE, wind, charge); s.aimAt(course.hole.pin.x, course.hole.pin.z); return s; };
/** So weit trägt der Driver mit voller Kraft. */
const carry = (boost: Boost) => { const s = state(); while (s.club > 0) s.setClub(s.club - 1); s.setBoost(boost); s.setPower(1); return s.hit(s.stroke(0, 0)).carry; };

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
