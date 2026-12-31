import assert from 'node:assert/strict';
import test from 'node:test';
import { COURSES } from './golfCourses.ts';
import type { Boost } from '../src/features/games/golf/model/boost.ts';
import { TEE } from '../src/features/games/golf/model/course.ts';
import type { Spot } from '../src/features/games/golf/model/course.ts';
import { PuttState } from '../src/features/games/golf/model/puttState.ts';
import { ShotState } from '../src/features/games/golf/model/shotState.ts';
import { steer } from '../src/features/games/golf/model/steer.ts';
import { HOW } from '../src/features/games/golf/model/tips.ts';

const bay = COURSES.muehlenbucht, { pin } = bay.hole, calm = { x: 0, z: 0 }, windy = { x: 4, z: -2 };
const shot = (boost: Boost = '', wind = calm, helped = true) => { const s = new ShotState(bay, TEE, wind, 4, helped); s.aimAt(-41, -84); if (boost) s.setBoost(boost); return s; };
const way = (to: Spot, from: Spot = TEE) => (Math.atan2(to.x - from.x, -(to.z - from.z)) * 180) / Math.PI;
const far = (s: ShotState) => Math.hypot(s.target.x, s.target.z);

test('Wischen: nach rechts dreht nach rechts, langsam fein und schnell weit', () => {
  assert.ok(steer(10, 16) > 0 && steer(-10, 16) === -steer(10, 16) && steer(0, 0) === 0);
  const slow = steer(1, 16), quick = steer(20, 16) / 20;
  assert.ok(quick > slow * 4, `${quick / slow}`);
  assert.ok(slow * 100 < 0.1, 'ein Pixel sind auf 100 m keine 10 cm');
  assert.ok(steer(20, 16) * 15 > 0.9, 'ein schneller Wisch reicht quer über die Bahn');
  assert.ok(steer(1, 16, 'putt') > slow && steer(1, 16, 'putt') * 6 < 0.01, 'auf dem Grün kein Zentimeter auf 6 m');
  for (let v = 1; v < 40; v++) assert.ok(steer(v + 1, 16) > steer(v, 16), 'schneller heißt immer weiter');
});

test('Drehen ändert nur die Richtung', () => {
  for (const wind of [calm, windy]) {
    const s = shot('', wind), { power } = s.shot, { club } = s, from = way(s.target);
    s.turn(0.1);
    assert.deepEqual([s.shot.power, s.club], [power, club]);
    assert.ok(way(s.target) > from + 4);
  }
  const putt = new PuttState(bay, { x: pin.x + 5, z: pin.z + 3 }, 4), { aim, power } = putt.shot;
  putt.turn(0.1);
  assert.ok(putt.shot.aim > aim && putt.shot.power === power);
});

test('Kraft und Schläger ändern nur die Weite, auch bei Kurven und Seitendrall', () => {
  const bent = shot(); bent.setSpin(0, 1);
  for (const s of [shot(), shot('links'), shot('rechts'), shot('rechts', windy), shot('links', windy, false), bent]) {
    const start = way(s.target);
    let last = Infinity;
    for (const power of [1, 0.8, 0.6, 0.4]) {
      s.setPower(power);
      assert.ok(Math.abs(way(s.target) - start) < (s.boost || s.spin.side ? 0.4 : 0.01), `${s.boost}: ${way(s.target) - start}`);
      assert.ok(far(s) < last); last = far(s);
    }
  }
});

test('Anderer Schläger: gleiche Kraft, gleiche Richtung, andere Weite', () => {
  for (const boost of ['', 'rechts'] as const) {
    const s = shot(boost), start = way(s.target), reached: number[] = [];
    s.setPower(0.7);
    while (s.club > 0) s.nextClub();
    for (let i = 0; i < 4; i++) {
      assert.equal(s.shot.power, 0.7); assert.ok(Math.abs(way(s.target) - start) < 0.4, `${way(s.target) - start}`);
      reached.push(far(s)); s.nextClub();
    }
    assert.equal(s.club, 0, 'nach dem letzten kommt wieder der erste');
    assert.deepEqual(reached, [...reached].sort((a, b) => b - a));
  }
});

test('Profi-Schwung: die getroffene Kraft rückt an der Richtung nichts zurecht', () => {
  const s = shot('rechts'), { aim, power } = s.shot;
  s.pull(power - 0.2);
  assert.equal(s.shot.aim, aim);
  s.pull(power);
  assert.deepEqual([s.shot.aim, s.shot.power], [aim, power]);
});

test('Wer tippt statt zu wischen, bekommt einen kurzen Hinweis', () => assert.ok(HOW.length <= 46 && /Wische/.test(HOW)));
