import type { Spot } from './course.ts';

/**
 * Bewegte Hindernisse. Ihre Lage hängt nur von der Uhrzeit des Spielfelds ab: Mit dem Schlag reist diese Zeit mit,
 * deshalb trifft oder verfehlt der Ball auf jedem Gerät dasselbe.
 */
export interface MillMover extends Spot { kind: 'mill'; /** Fuß der Mühle über dem Meer */ y: number; scale: number; turn: number; speed: number }
export interface BalloonMover { kind: 'balloon'; from: [number, number, number]; to: [number, number, number]; scale: number; /** Sekunden hin und zurück */ period: number; tones: [string, string] }
export type Mover = MillMover | BalloonMover;
/** Ort und Tempo des Balls, wird beim Treffen verändert. */
export interface Body { x: number; y: number; z: number; vx: number; vy: number; vz: number }

/** Maße der Mühle in ihrer eigenen Größe, passend zu `windmill()` in world/props.ts. */
export const MILL = { axis: 10.6, front: 3.6, foot: 3.5, neck: 2.3, wing: [1.4, 6.7], wide: [-0.15, 1.5] } as const;
/** Halbmesser der Ballonhülle in ihrer eigenen Größe. */
const HULL = 3.7;
const QUARTER = Math.PI / 2;
/** So nah an der Flügelebene berührt der Ball den Flügel. */
const CLEAR = 0.25;

/** Nach dieser Zeit sieht das Hindernis wieder gleich aus. */
export const periodOf = (m: Mover) => (m.kind === 'mill' ? QUARTER / m.speed : m.period);
export const sailAngle = (m: MillMover, time: number) => -time * m.speed;
export function balloonAt({ from, to, period }: BalloonMover, time: number): [number, number, number] {
  const k = 0.5 - 0.5 * Math.cos((time / period) * 2 * Math.PI);
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
}

/** Prallt der Ball ab? `before` ist der Ort einen Rechenschritt früher. Ohne `time` zählt nur, was fest steht. */
export function strikes(m: Mover, b: Body, before: { x: number; y: number; z: number }, time?: number): boolean {
  if (m.kind === 'mill') return tower(m, b) || (time !== undefined && wings(m, b, before, time));
  if (time === undefined) return false;
  const [x, y, z] = balloonAt(m, time), dx = b.x - x, dy = b.y - y, dz = b.z - z, r = HULL * m.scale, d = Math.hypot(dx, dy / 1.15, dz);
  if (d > r) return false;
  // Weicher Stoff: der Ball federt vom Mittelpunkt weg und verliert fast alles Tempo
  const nx = dx / d, ny = dy / d, nz = dz / d, into = b.vx * nx + b.vy * ny + b.vz * nz;
  if (into > 0) return false;
  b.vx = (b.vx - 1.6 * into * nx) * 0.3; b.vy = (b.vy - 1.6 * into * ny) * 0.3; b.vz = (b.vz - 1.6 * into * nz) * 0.3;
  return true;
}

/** Der Turm steht fest, wird nach oben schmaler und wirft den Ball zurück. */
function tower(m: MillMover, b: Body): boolean {
  const up = (b.y - m.y) / m.scale;
  if (up > 12.6) return false;
  const dx = b.x - m.x, dz = b.z - m.z, d = Math.hypot(dx, dz), r = (MILL.foot + (MILL.neck - MILL.foot) * Math.min(1, Math.max(0, up / 10))) * m.scale;
  if (d >= r) return false;
  const nx = dx / (d || 1), nz = dz / (d || 1), into = b.vx * nx + b.vz * nz;
  b.x = m.x + nx * (r + 0.05); b.z = m.z + nz * (r + 0.05);
  if (into >= 0) return false;
  b.vx = (b.vx - 1.35 * into * nx) * 0.6; b.vz = (b.vz - 1.35 * into * nz) * 0.6;
  return into < -1.5;
}

/** Vier Flügel in einer Ebene vor dem Turm. */
function wings(m: MillMover, b: Body, before: { x: number; y: number; z: number }, time: number): boolean {
  const nx = Math.sin(m.turn), nz = Math.cos(m.turn), front = MILL.front * m.scale;
  const side = (p: { x: number; z: number }) => (p.x - m.x) * nx + (p.z - m.z) * nz - front, now = side(b), then = side(before);
  if (now * then > 0 && Math.abs(now) >= CLEAR) return false;
  const across = ((b.x - m.x) * nz - (b.z - m.z) * nx) / m.scale, high = (b.y - m.y) / m.scale - MILL.axis, a = -sailAngle(m, time);
  const u = across * Math.cos(a) - high * Math.sin(a), v = across * Math.sin(a) + high * Math.cos(a);
  for (const [x, y] of [[u, v], [v, -u], [-u, -v], [-v, u]]) {
    if (y < MILL.wing[0] || y > MILL.wing[1] || x < MILL.wide[0] || x > MILL.wide[1]) continue;
    // Zurück auf die Seite, von der er kam, sonst trifft ihn derselbe Flügel im nächsten Rechenschritt noch einmal
    const back = (then < 0 ? -CLEAR : CLEAR) - now;
    b.x += nx * back; b.z += nz * back;
    b.vx *= -0.12; b.vz *= -0.12; b.vy = Math.min(b.vy, 0) - 3;
    return true;
  }
  return false;
}
