import assert from 'node:assert/strict';
import test from 'node:test';
import { bakedStamp, stampOf } from './golf-bake.mjs';
import { COURSES, play, stateFor, WINDS } from './golfCourses.ts';
import { gradeOf, missOf } from '../src/features/games/golf/model/aiming.ts';
import { TEE } from '../src/features/games/golf/model/course.ts';
import { HOLE_IDS, holeOf } from '../src/features/games/golf/model/holes/index.ts';
import { legsOf, LIMIT } from '../src/features/games/golf/model/legs.ts';
import { PuttState } from '../src/features/games/golf/model/puttState.ts';
import { Round } from '../src/features/games/golf/model/round.ts';
import { ShotState } from '../src/features/games/golf/model/shotState.ts';
import { settle } from '../src/features/games/golf/model/stroke.ts';
import type { Lie, Stroke } from '../src/features/games/golf/model/stroke.ts';

const bay = COURSES.muehlenbucht;

test('die gebackenen Bahnen passen zu den Quellen (sonst: npm run golf:bake)', () => { for (const id of HOLE_IDS) assert.equal(bakedStamp(id), stampOf(id), id); });

test('Fahne, Ziele und Plätze liegen auf jeder Bahn richtig', () => {
  for (const id of HOLE_IDS) {
    const course = COURSES[id], { pin, safe, bold, near } = holeOf(id);
    assert.ok(course.edge('green', pin.x, pin.z) > 2, `${id}: Fahne`);
    for (const { x, z } of [safe, bold, ...near]) assert.ok(['green', 'fairway', 'tee'].includes(course.ground(x, z)) && course.crown(x, z) === 0, `${id}: ${x}/${z} ist ${course.ground(x, z)}`);
  }
});

test('perfekte Schläge: höchstens Par, bei jedem Wind, mutig und sicher', () => {
  for (const id of HOLE_IDS) for (const wind of WINDS) for (const bold of [true, false]) {
    // Die Mühle dreht sich: gewertet wird, wer einen freien Moment abwartet
    const tries = [0, 0.5, 1].map((at) => play(COURSES[id], wind, { bold, at, grade: 'perfect' }).round), best = Math.min(...tries.map((r) => (r.holed ? r.strokes : 99)));
    assert.ok(best <= holeOf(id).par, `${id} ${JSON.stringify(wind)} ${bold ? 'mutig' : 'sicher'}: ${best}`);
  }
});

test('wer oft danebentippt, kommt trotzdem an oder hört nach zehn Schlägen auf', () => {
  for (const id of HOLE_IDS) for (const needle of [-40, 15]) {
    const { round } = play(COURSES[id], WINDS[0], { needle });
    assert.ok(round.over && round.strokes <= LIMIT && (round.holed || round.strokes === LIMIT));
  }
});

test('Mühlenflügel und Ballons geben dem Ball einen Stoß, sie halten ihn nicht fest', () => {
  for (const [id, x, z] of [['riesenmuehle', -8, -134], ['riesenmuehle', -4, -128], ['ballonkueste', -22, -254]] as const) {
    let knocks = 0;
    for (let at = 0; at < 24; at += 0.2) {
      const state = new ShotState(COURSES[id], TEE, WINDS[1]);
      if (id === 'ballonkueste') state.setBoost('turbo');
      state.aimAt(x, z);
      const { bounces, path } = state.hit(state.stroke(0, at)), first = bounces.findIndex(({ ground }) => ground === 'mover');
      if (first < 0) continue;
      knocks++;
      const soon = bounces.filter((b) => b.ground === 'mover' && b.at - bounces[first].at < 20);
      assert.ok(soon.length <= 2, `${id} ${at.toFixed(1)}: ${soon.length} Treffer in einer halben Sekunde`);
      assert.ok(path.length < 900, 'der Ball kommt zur Ruhe');
    }
    if (id === 'riesenmuehle') assert.ok(knocks > 0, 'manchmal ist ein Flügel im Weg');
  }
});
test('ein anderes Gerät spielt jeden Schlag aus den Zahlen genau nach, auch gegen Mühle und Ballon', () => {
  for (const id of HOLE_IDS) for (const [needle, at] of [[0, 3.3], [-22, 71.9]]) for (const { before, stroke, after } of play(COURSES[id], WINDS[1], { needle, at }).moves) {
    const wire = JSON.parse(JSON.stringify({ before, stroke, after })) as { before: Lie; stroke: Stroke; after: Lie };
    const round = new Round(COURSES[id], TEE, LIMIT);
    round.lie = wire.before;
    const state = stateFor(COURSES[id], round, WINDS[1]);
    state.take(wire.stroke);
    const flight = state.hit(wire.stroke);
    assert.equal(settle(flight, wire.before, wire.after), flight, 'nichts zu korrigieren');
    round.play(flight, wire.stroke, 'good');
    assert.deepEqual(round.lie, after);
  }
});

test('kleine Rechenunterschiede: die Bahn endet genau, wo der Ball wirklich liegt', () => {
  const [{ before, stroke, after }] = play(bay, WINDS[0], { needle: 12 }).moves, state = new ShotState(bay, before, WINDS[0], before.charge);
  state.take(stroke);
  const flight = state.hit(stroke), bent = settle(flight, before, { ...after, x: after.x + 0.4, z: after.z - 0.3 }), [x, , z] = bent.path.at(-1)!;
  const [fx, , fz] = flight.path.at(-1)!;
  assert.ok(Math.abs(x - fx - 0.4) < 1e-6 && Math.abs(z - fz + 0.3) < 1e-6);
  assert.deepEqual(bent.path[0], flight.path[0]);
});

test('Wasser kostet einen Schlag, der Ball bleibt liegen', () => {
  const round = new Round(bay, TEE, LIMIT), state = new ShotState(bay, TEE, WINDS[0], 4);
  state.aimAt(45, -90);
  const stroke = state.stroke(0, 0), { kind } = round.play(state.hit(stroke), stroke, 'good');
  assert.equal(kind, 'penalty');
  assert.deepEqual([round.strokes, round.ball, round.careful], [2, { ...TEE }, true]);
});

test('Nah ran: ein Schlag, gemessen wird bis zur Fahne, Wasser zählt voll', () => {
  const [{ spot, limit }] = legsOf({ mode: 'near', holes: ['muehlenbucht'] }), round = new Round(bay, spot, limit), state = new ShotState(bay, spot, WINDS[0], 4);
  state.aimAt(bay.hole.pin.x, bay.hole.pin.z);
  const stroke = state.stroke(0, 0);
  round.play(state.hit(stroke), stroke, 'perfect');
  assert.ok(round.over && round.strokes === 1 && round.lie.far < 12, `${round.lie.far}`);
  const wet = new Round(bay, TEE, 1), into = new ShotState(bay, TEE, WINDS[0], 4);
  into.aimAt(45, -90);
  wet.play(into.hit(into.stroke(0, 0)), into.stroke(0, 0), 'off');
  assert.deepEqual([wet.over, wet.strokes, wet.lie.far], [true, 1, 40]);
});

test('Zeiger: Mitte sitzt, grüne Zone ist gut, daneben verzogen', () => {
  const risk = { good: 20, perfect: 3, speed: 2 };
  assert.deepEqual([0, 2.9, 10, -19, 30, -56].map((n) => gradeOf(risk, missOf(risk, n))), ['perfect', 'perfect', 'good', 'good', 'off', 'off']);
  assert.ok(Math.abs(missOf(risk, 56)) <= 1);
});
