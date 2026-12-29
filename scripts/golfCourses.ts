import { gunzipSync } from 'node:zlib';
import { bakedBytes } from './golf-bake.mjs';
import { missOf } from '../src/features/games/golf/model/aiming.ts';
import type { Grade } from '../src/features/games/golf/model/aiming.ts';
import { advise } from '../src/features/games/golf/model/caddie.ts';
import type { Course, Wind } from '../src/features/games/golf/model/flight.ts';
import { growForest, rootForest } from '../src/features/games/golf/model/forest.ts';
import { readGround } from '../src/features/games/golf/model/ground.ts';
import type { HoleId } from '../src/features/games/golf/model/hole.ts';
import { HOLE_IDS, holeOf } from '../src/features/games/golf/model/holes/index.ts';
import { LIMIT } from '../src/features/games/golf/model/legs.ts';
import { PuttState } from '../src/features/games/golf/model/puttState.ts';
import { Round } from '../src/features/games/golf/model/round.ts';
import { ShotState } from '../src/features/games/golf/model/shotState.ts';
import type { Lie, Stroke } from '../src/features/games/golf/model/stroke.ts';

/** Dieselben Bahnen wie im Spiel, samt Bäumen, nur ohne Bild. */
export const COURSES = Object.fromEntries(HOLE_IDS.map((id) => {
  const ground = readGround(new Uint8Array(gunzipSync(bakedBytes(id))), holeOf(id));
  rootForest(growForest(holeOf(id)), ground);
  return [id, ground];
})) as Record<HoleId, Course>;
export const WINDS: Wind[] = [{ x: 2.6, z: -1.2 }, { x: -3.5, z: 1.5 }, { x: 0, z: 4 }, { x: 1, z: -3.8 }];

export const stateFor = (course: Course, { lie, putting }: Round, wind: Wind) => (putting ? new PuttState(course, lie, lie.charge) : new ShotState(course, lie, wind, lie.charge));
/** Spielt wie jemand, der jedem Vorschlag folgt. `needle`: wo der Zeiger stoppt, `at`: wo die Hindernisse beim Treffen stehen. */
export function play(course: Course, wind: Wind, { needle = 0, bold = true, at = 0, grade = 'good' as Grade } = {}) {
  const round = new Round(course, { x: 0, z: 0 }, LIMIT), moves: { before: Lie; stroke: Stroke; after: Lie }[] = [];
  while (!round.over) {
    const state = stateFor(course, round, wind);
    if (state instanceof ShotState) {
      const tip = advise(course, state), daring = bold && !round.careful && tip.bold;
      if (daring && tip.boost) state.setBoost(tip.boost);
      const goal = (daring || (tip.safe ?? tip.bold))!;
      state.aimAt(goal.x, goal.z);
    }
    const before = round.lie, stroke = state.stroke(missOf(state.risk, needle), at);
    round.play(state.hit(stroke), stroke, grade);
    moves.push({ before, stroke, after: round.lie });
  }
  return { round, moves };
}
