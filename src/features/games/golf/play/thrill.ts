import type { Spot } from '../model/course.ts';
import { RATE } from '../model/flight.ts';
import type { Flight } from '../model/flight.ts';
import { clamp } from '../model/noise.ts';

/** Der spannende Moment am Loch, in Sekunden auf der Flugbahn, und wie langsam er zu sehen ist. */
export interface Thrill { from: number; to: number; speed: number }
/** So dicht (Meter) muss der Ball ans Loch kommen, und von so weit her. */
const NEAR = 0.55, START = 2.5;

/** Rollt der Ball ins Loch oder haarscharf vorbei? Kurze Putts sind nicht spannend genug. */
export function thrillOf({ path, land }: Flight, pin: Spot): Thrill | null {
  const away = (i: number) => Math.hypot(path[i][0] - pin.x, path[i][2] - pin.z), last = path.length - 1;
  let best = land;
  for (let i = land; i <= last; i++) if (away(i) < away(best)) best = i;
  if (away(best) > NEAR || away(land) < START) return null;
  let from = best, to = best;
  while (from > land && away(from - 1) < 1.7) from--;
  while (to < last && away(to + 1) < 0.9) to++;
  return { from: from / RATE, to: to / RATE, speed: clamp((to - from) / RATE / 1.3, 0.28, 0.85) };
}
