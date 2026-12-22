import { test } from 'node:test';
import assert from 'node:assert/strict';
import { balloonHit, balloonMissions, balloonWaveComplete, makeBalloonWave, replaceBalloon } from '../src/features/games/safari/balloons/balloonWave.ts';

test('every mission is winnable even when balloons only change on tap', () => {
  for (const players of [1, 2] as const) {
    for (const [index, mission] of balloonMissions.entries()) {
      for (const roll of [.01, .26, .51, .76]) {
        let wave = makeBalloonWave(index, players, roll);
        const taps = (players === 1 ? mission.solo : mission.team) * players;
        for (let tap = 0; tap < taps; tap++) {
          for (const goal of wave.goals.filter(goal => goal.count < goal.need)) {
            assert.ok(wave.flights.some(flight => flight.symbol === goal.symbol));
          }
          const lane = wave.flights.findIndex(flight => balloonHit(wave, flight.symbol) === 'target');
          wave = replaceBalloon(wave, lane, wave.flights[lane].id, true, roll);
        }
        assert.equal(balloonWaveComplete(wave), true);
      }
    }
  }
});

test('distractors, vanished balloons and stale tap events never score', () => {
  const wave = makeBalloonWave(0, 2, .01);
  const decoy = wave.flights.findIndex(flight => balloonHit(wave, flight.symbol) === 'try-again');
  assert.equal(replaceBalloon(wave, decoy, wave.flights[decoy].id, true, 0), wave);

  const target = wave.flights[0];
  const replaced = replaceBalloon(wave, 0, target.id, false, 0);
  assert.deepEqual(replaced.goals.map(goal => goal.count), [0, 0]);
  assert.notEqual(replaced.flights[0].id, target.id);
  assert.equal(replaced.flights[0].symbol, target.symbol);
  assert.equal(replaceBalloon(replaced, 0, target.id, true, 0), replaced);
});

test('a gold balloon is a bonus and does not complete either team goal', () => {
  let wave = makeBalloonWave(0, 2, .01);
  wave = replaceBalloon(wave, 0, wave.flights[0].id, true, 0);
  wave = replaceBalloon(wave, 3, wave.flights[3].id, true, 0);
  const bonus = wave.flights.findIndex(flight => flight.symbol === 'gold');
  assert.notEqual(bonus, -1);
  wave = replaceBalloon(wave, bonus, wave.flights[bonus].id, true, 0);
  assert.deepEqual(wave.goals.map(goal => goal.count), [1, 1]);
  assert.equal(wave.gold, 1);
  assert.equal(wave.flights.some(flight => flight.symbol === 'gold'), false);
});
