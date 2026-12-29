import type { Boost } from './boost.ts';
import { atTee } from './course.ts';
import type { Spot } from './course.ts';
import { clamp } from './noise.ts';
import type { Course } from './flight.ts';
import type { ShotState } from './shotState.ts';

/** `boost`: Mutig heißt hier, mit so viel Turbo zu schlagen. */
export interface Advice { bold: Spot | null; safe: Spot | null; boost?: Boost }
const away = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);

function overWater(c: Course, a: Spot, b: Spot): boolean {
  let wet = 0;
  for (let i = 1; i < 30; i++) if (c.height(a.x + ((b.x - a.x) * i) / 30, a.z + ((b.z - a.z) * i) / 30) < 0) wet++;
  return wet > 1;
}

/** Der Caddie schlägt vor: direkt zur Fahne, wenn sie erreichbar ist, und einen sicheren Weg, wenn Wasser lockt. */
export function advise(c: Course, state: ShotState): Advice {
  const { pin, line, bold: brave, safe } = c.hole, { from } = state, far = away(from, pin), dry = () => !state.flight.tree && state.flight.rest.ground !== 'water';
  if (atTee(from)) return brave.boost && !state.allows(brave.boost) ? { bold: null, safe } : { bold: brave, safe, boost: brave.boost };
  let bold: Spot | null = null;
  if (far <= state.longest * 0.97 + 8) {
    // Absichtlich etwas zu kurz: das letzte Stück holt sich, wer selbst feiner zielt
    const short = clamp(far * 0.06, 0.8, 6), goal = { x: pin.x + ((from.x - pin.x) / far) * short, z: pin.z + ((from.z - pin.z) / far) * short }, to = { ...goal };
    for (let i = 0; i < 5; i++) {
      state.aimAt(to.x, to.z);
      const { rest } = state.flight;
      if (away(rest, goal) < 0.7) break;
      to.x += (goal.x - rest.x) * 0.8; to.z += (goal.z - rest.z) * 0.8;
    }
    if (dry()) bold = { ...state.target };
  }
  if (bold && !overWater(c, from, pin)) return { bold, safe: null };
  const steps = line.map(([x, z]) => ({ x, z })).filter((p) => away(p, from) > 22 && away(p, from) < state.longest * 0.92 && away(p, pin) < far - 12).sort((a, b) => away(a, pin) - away(b, pin));
  for (let i = 0; i < steps.length; i += 3) {
    if (overWater(c, from, steps[i])) continue;
    state.aimAt(steps[i].x, steps[i].z);
    if (dry() && c.edge('fairway', state.flight.rest.x, state.flight.rest.z) > -3) return { bold, safe: steps[i] };
  }
  if (bold) return { bold, safe: null };
  // Eng zwischen Bäumen: irgendeine freie Lücke suchen, die näher ans Loch bringt
  const base = Math.atan2(pin.x - from.x, -(pin.z - from.z));
  let gap: Spot | null = null, best = 1e9;
  for (const far of [60, 30, 14]) for (const turn of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1]) {
    const to = { x: from.x + Math.sin(base + turn) * far, z: from.z - Math.cos(base + turn) * far };
    state.aimAt(to.x, to.z);
    if (dry() && c.ground(state.flight.rest.x, state.flight.rest.z) !== 'bunker' && away(state.flight.rest, pin) < best) { best = away(state.flight.rest, pin); gap = to; }
  }
  return { bold: null, safe: gap ?? steps[0] ?? { x: pin.x, z: pin.z } };
}
