import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { bakedBytes, bakedStamp, stampOf } from './golf-bake.mjs';
import { gradeOf, missOf } from '../src/features/games/golf/model/aiming.ts';
import { advise } from '../src/features/games/golf/model/caddie.ts';
import { PAR, PIN, TEE } from '../src/features/games/golf/model/course.ts';
import type { Wind } from '../src/features/games/golf/model/flight.ts';
import { growForest, rootForest } from '../src/features/games/golf/model/forest.ts';
import { readGround } from '../src/features/games/golf/model/ground.ts';
import { PuttState } from '../src/features/games/golf/model/puttState.ts';
import { LIMIT, Round } from '../src/features/games/golf/model/round.ts';
import { ShotState } from '../src/features/games/golf/model/shotState.ts';
import { settle } from '../src/features/games/golf/model/stroke.ts';
import type { Lie, Stroke } from '../src/features/games/golf/model/stroke.ts';

// Dieselbe Bahn wie im Spiel, samt Bäumen, nur ohne Bild
const ground = readGround(new Uint8Array(gunzipSync(bakedBytes())));
rootForest(growForest(), ground);
const WINDS: Wind[] = [{ x: 2.6, z: -1.2 }, { x: -3.5, z: 1.5 }, { x: 0, z: 4 }, { x: 1, z: -3.8 }];

/** Spielt wie jemand, der jedem Vorschlag folgt. `needle` ist die Stelle, an der er den Zeiger stoppt. */
function play(wind: Wind, needle: number, bold = true) {
  const round = new Round(ground), moves: { before: Lie; stroke: Stroke; after: Lie }[] = [];
  while (!round.over) {
    const state = round.putting ? new PuttState(ground, round.ball) : new ShotState(ground, round.ball, wind);
    if (state instanceof ShotState) {
      const tip = advise(ground, state), goal = (bold && !round.careful ? tip.bold ?? tip.safe : tip.safe ?? tip.bold)!;
      state.aimAt(goal.x, goal.z);
    }
    const before = round.lie, stroke = state.stroke(missOf(state.risk, needle));
    round.play(state.hit(stroke.miss));
    moves.push({ before, stroke, after: round.lie });
  }
  return { round, moves };
}

test('die gebackene Bahn passt zu den Quellen (sonst: npm run golf:bake)', () => assert.equal(bakedStamp(), stampOf()));

test('perfekte Schläge: mutig unter Par, sicher mindestens Par, bei jedem Wind', () => {
  for (const wind of WINDS) for (const bold of [true, false]) {
    const { round } = play(wind, 0, bold);
    assert.ok(round.holed && round.strokes <= PAR - (bold ? 1 : 0), `${JSON.stringify(wind)} ${bold ? 'mutig' : 'sicher'}: ${round.strokes}`);
  }
});

test('wer oft danebentippt, kommt trotzdem an oder hört nach zehn Schlägen auf', () => {
  for (const needle of [-40, -15, 15, 40]) {
    const { round } = play(WINDS[0], needle);
    assert.ok(round.over && round.strokes <= LIMIT && (round.holed || round.strokes === LIMIT));
  }
});

test('ein anderes Gerät spielt jeden Schlag aus den Zahlen genau nach', () => {
  for (const needle of [0, 9, -22, 45]) for (const { before, stroke, after } of play(WINDS[1], needle).moves) {
    const wire = JSON.parse(JSON.stringify({ before, stroke, after })) as { before: Lie; stroke: Stroke; after: Lie };
    const round = new Round(ground);
    round.lie = wire.before;
    const state = round.putting ? new PuttState(ground, round.ball) : new ShotState(ground, round.ball, WINDS[1]);
    state.take(wire.stroke);
    const flight = state.hit(wire.stroke.miss);
    assert.equal(settle(flight, wire.before, wire.after), flight, 'nichts zu korrigieren');
    round.play(flight);
    assert.deepEqual(round.lie, after);
  }
});

test('kleine Rechenunterschiede: die Bahn endet genau, wo der Ball wirklich liegt', () => {
  const [{ before, stroke, after }] = play(WINDS[0], 12).moves, state = new ShotState(ground, before, WINDS[0]);
  state.take(stroke);
  const flight = state.hit(stroke.miss), bent = settle(flight, before, { ...after, x: after.x + 0.4, z: after.z - 0.3 }), [x, , z] = bent.path.at(-1)!;
  const [fx, , fz] = flight.path.at(-1)!;
  assert.ok(Math.abs(x - fx - 0.4) < 1e-6 && Math.abs(z - fz + 0.3) < 1e-6);
  assert.deepEqual(bent.path[0], flight.path[0]);
});

test('Wasser kostet einen Schlag, der Ball bleibt liegen', () => {
  const round = new Round(ground), state = new ShotState(ground, TEE, WINDS[0]);
  state.aimAt(45, -90);
  const { kind } = round.play(state.hit(0));
  assert.equal(kind, 'penalty');
  assert.deepEqual([round.strokes, round.ball, round.careful], [2, { ...TEE }, true]);
});

test('Zeiger: Mitte sitzt, grüne Zone ist gut, daneben verzogen', () => {
  const risk = { good: 20, perfect: 3, speed: 2 };
  assert.deepEqual([0, 2.9, 10, -19, 30, -56].map((n) => gradeOf(risk, missOf(risk, n))), ['perfect', 'perfect', 'good', 'good', 'off', 'off']);
  assert.ok(Math.abs(missOf(risk, 56)) <= 1);
});

test('das Loch liegt auf dem Grün', () => assert.ok(ground.edge('green', PIN.x, PIN.z) > 0));
