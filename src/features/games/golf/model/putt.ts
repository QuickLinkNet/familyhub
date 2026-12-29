import { CUP } from './course.ts';
import type { Spot } from './course.ts';
import { BOUNCE, RATE } from './flight.ts';
import type { Course, Flight, Point } from './flight.ts';

const STEPS = 3, DT = 1 / (RATE * STEPS), G = 9.81, STOP = 1.5, PULL = 0.42, R = 0.075;
/** Bis zu diesem Rand neben dem Grün rollt der Ball noch wie auf dem Grün. */
const APRON = -2.1;

/** Rollen auf dem Grün: das Gefälle zieht den Ball zur Seite, genau wie es das Raster zeigt. */
function push(c: Course, b: { x: number; z: number; vx: number; vz: number }): number {
  const n = c.slope(b.x, b.z), v = Math.hypot(b.vx, b.vz), stop = c.edge('green', b.x, b.z) > APRON ? STOP : BOUNCE[c.ground(b.x, b.z)][2];
  b.vx += (-n.x * G * PULL - (b.vx / v) * stop) * DT;
  b.vz += (-n.z * G * PULL - (b.vz / v) * stop) * DT;
  b.x += b.vx * DT; b.z += b.vz * DT;
  return v;
}

export function putt(c: Course, from: Spot, aim: number, speed: number): Flight {
  const { pin } = c.hole;
  const b = { ...from, vx: Math.sin(aim) * speed, vz: -Math.cos(aim) * speed }, path: Point[] = [[b.x, c.height(b.x, b.z) + R, b.z]], bounces: Flight['bounces'] = [];
  let holed = false, y = path[0][1];
  for (let i = 1; i < RATE * STEPS * 16; i++) {
    const v = push(c, b);
    y = c.height(b.x, b.z) + R;
    if (Math.hypot(b.x - pin.x, b.z - pin.z) < CUP.radius && v < CUP.speed) { holed = true; b.x = pin.x; b.z = pin.z; break; }
    if (y < R) { bounces.push({ at: path.length, ground: 'water', force: 3 }); y = 0; break; }
    if (Math.hypot(b.vx, b.vz) < 0.08) break;
    if (i % STEPS === 0) path.push([b.x, y, b.z]);
  }
  path.push([b.x, y, b.z]);
  return { path, land: 0, bounces, rest: { x: b.x, y, z: b.z, ground: c.ground(b.x, b.z) }, carry: Math.hypot(b.x - from.x, b.z - from.z), apex: y, holed };
}

/** Sucht Richtung und Tempo, damit der Ball am Ziel noch mit `pass` ankommt. Nach wenigen Versuchen sitzt es. */
export function solvePutt(c: Course, from: Spot, to: Spot, pass = 1.05): { aim: number; speed: number } {
  const dist = Math.hypot(to.x - from.x, to.z - from.z), base = Math.atan2(to.x - from.x, -(to.z - from.z));
  let aim = base, energy = 2 * STOP * dist + pass * pass;
  for (let i = 0; i < 9; i++) {
    const speed = Math.sqrt(energy), b = { ...from, vx: Math.sin(aim) * speed, vz: -Math.cos(aim) * speed };
    let far = 0, v = speed;
    for (let k = 0; k < RATE * STEPS * 16 && far < dist && v > 0.08; k++) { v = push(c, b); far = Math.hypot(b.x - from.x, b.z - from.z); }
    let off = Math.atan2(b.x - from.x, -(b.z - from.z)) - base;
    off -= Math.round(off / (2 * Math.PI)) * 2 * Math.PI;
    aim -= off;
    const more = far < dist ? 2 * STOP * (dist - far) + pass * pass : pass * pass - v * v;
    energy = Math.min(200, Math.max(0.05, energy + more));
    if (Math.abs(off) < 0.0006 && Math.abs(more) < 0.02) break;
  }
  return { aim, speed: Math.sqrt(energy) };
}
