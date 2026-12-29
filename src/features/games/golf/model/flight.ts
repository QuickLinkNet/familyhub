import { TRICKS } from './boost.ts';
import type { Boost } from './boost.ts';
import { CUP } from './course.ts';
import type { Ground } from './course.ts';
import type { GroundMap } from './ground.ts';
import { strikes } from './movers.ts';

/** Ballflug mit festem Zeitschritt: gleiche Eingabe = gleicher Flug. Online reicht es, den Schlag zu schicken. */
export type Course = Pick<GroundMap, 'hole' | 'height' | 'slope' | 'ground' | 'edge' | 'crown'>;
export interface Spin { top: number; side: number }
export interface Shot { x: number; z: number; aim: number; power: number; club: Club; spin: Spin; miss: number; boost?: Boost; /** Das Kleeblatt macht jede Lage gut. */ sure?: boolean }
export interface Club { id: string; name: string; speed: number; loft: number; spin: number }
export interface Wind { x: number; z: number }
export type Point = [number, number, number];
export interface Bounce { at: number; ground: Ground | 'tree' | 'mover' | 'ice' | 'back'; force: number }
export interface Flight { path: Point[]; land: number; bounces: Bounce[]; rest: { x: number; y: number; z: number; ground: Ground }; carry: number; apex: number; holed?: boolean; tree?: boolean; /** An einem bewegten Hindernis abgeprallt. */ hit?: boolean }

export const CLUBS: Club[] = [
  { id: 'driver', name: 'Driver', speed: 70, loft: 13.5, spin: 0.2 },
  { id: 'wood', name: 'Holz', speed: 60, loft: 17, spin: 0.21 },
  { id: 'iron', name: 'Eisen', speed: 50, loft: 23, spin: 0.24 },
  { id: 'wedge', name: 'Wedge', speed: 36, loft: 44, spin: 0.26 },
];
/** So schnell läuft der Flug im Bild ab. */
export const SPEED = 1.15;
/** Bahnpunkte pro Sekunde. Beim Abspielen wird dazwischen weich gerechnet. */
export const RATE = 40;
const STEPS = 3, DT = 1 / (RATE * STEPS), G = 9.81, AIR = 0.0187, DRAG = 0.26, R = 0.06;
export const BOUNCE: Record<Ground, [number, number, number]> = { // Sprung, Tempo, Rollbremse
  green: [0.3, 0.55, 1.7], tee: [0.34, 0.6, 2.6], fairway: [0.36, 0.64, 2.8], rough: [0.22, 0.4, 6.5], beach: [0.1, 0.28, 9], bunker: [0.04, 0.12, 14], water: [0, 0, 0],
};
/** Eisschuss: so trägt das Wasser. */
const ICE: [number, number, number] = [0.34, 0.9, 5.5], FLAT = { x: 0, z: 0 };

/** Wo der Ball liegt, bestimmt, wie viel vom Schlag ankommt. */
export const LIE: Record<Ground, number> = { tee: 1, fairway: 1, green: 1, rough: 0.86, beach: 0.8, bunker: 0.72, water: 1 };

/** Was ein verzogener Schlag kostet (bei `miss` = 1): Richtung, Kurve und Kraft. */
const SLIP = { aim: 0.21, curve: 0.13, power: 0.16 };

/** Cobra: erst drückt der Drall kaum, dann reißt er den Ball nach oben. */
const cobra = (time: number) => (time < 0.75 ? 0.35 : time < 2.6 ? 2.35 : 0.9);

/**
 * `onlyAir` rechnet bis zum ersten Aufkommen und sieht über Bäume hinweg: so sucht die Zielhilfe.
 * `at` ist die Uhrzeit des Spielfelds beim Treffen. Ohne sie bleiben bewegte Hindernisse außen vor.
 */
export function fly(c: Course, s: Shot, wind: Wind, onlyAir = false, at?: number): Flight {
  const { pin, movers } = c.hole, { boost = '' } = s, trick = TRICKS[boost];
  const loft = (Math.min(60, s.club.loft + trick.loft) * Math.PI) / 180, v0 = s.club.speed * trick.speed * s.power * (s.sure ? 1 : LIE[c.ground(s.x, s.z)]) * (1 - Math.abs(s.miss) * SLIP.power), dir = s.aim + s.miss * SLIP.aim;
  const fx = Math.sin(dir), fz = -Math.cos(dir);
  let x = s.x, z = s.z, y = c.height(x, z) + R;
  let vx = fx * Math.cos(loft) * v0, vz = fz * Math.cos(loft) * v0, vy = Math.sin(loft) * v0;
  let lift = s.club.spin * (1 - s.spin.top * 0.3);
  let side = ((trick.curve ?? 0) * 70) / Math.max(20, v0) + s.spin.side * 0.13 + s.miss * SLIP.curve;
  const path: Point[] = [[x, y, z]], bounces: Bounce[] = [];
  let land = -1, apex = y, rolling = false, tree = false, holed = false, hit = false, down = false, touches = 0;
  for (let i = 1; i < RATE * STEPS * 24; i++) {
    if (!rolling) {
      const ox = x, oy = y, oz = z;
      const rx = vx - wind.x, rz = vz - wind.z, v = Math.hypot(rx, vy, rz), h = Math.hypot(rx, rz) || 1e-6;
      const d = AIR * DRAG * v, l = AIR * lift * (boost === 'cobra' ? cobra(i * DT) : 1) * v * v, q = AIR * side * v * v;
      vx += (-d * rx - (l * vy * rx) / (v * h) - (q * rz) / h) * DT;
      vz += (-d * rz - (l * vy * rz) / (v * h) + (q * rx) / h) * DT;
      vy += (-G - d * vy + (l * h) / v) * DT;
      lift *= 0.99985;
      // Spike: am höchsten Punkt ist Schluss mit Schweben
      if (boost === 'spike' && vy < 0) { if (!down) { down = true; lift = 0; } vy -= 16 * DT; }
      x += vx * DT; y += vy * DT; z += vz * DT;
      apex = Math.max(apex, y);
      const top = c.height(x, z);
      if (movers.length && !onlyAir) {
        const b = { x, y, z, vx, vy, vz }, force = Math.hypot(vx, vy, vz);
        for (const m of movers) if (strikes(m, b, { x: ox, y: oy, z: oz }, at === undefined ? undefined : at + (i * DT) / SPEED)) { bounces.push({ at: path.length, ground: 'mover', force }); hit = true; lift = side = 0; }
        ({ x, y, z, vx, vy, vz } = b);
      }
      // In einer Baumkrone verliert der Ball fast alles Tempo und fällt durch die Blätter
      if (!onlyAir && !tree && y > top + 1.8 && y < c.crown(x, z)) {
        bounces.push({ at: path.length, ground: 'tree', force: Math.hypot(vx, vy, vz) });
        tree = true; vx *= 0.16; vz *= 0.16; vy = Math.min(0, vy) * 0.25; lift = side = 0;
      }
      if (y <= Math.max(top, 0) + R && vy < 0) {
        const first = land < 0, ground = c.ground(x, z);
        if (first) { land = path.length; if (onlyAir) break; }
        const ice = top < 0 && !!trick.ice, back = ++touches === 2 && !ice ? trick.back ?? 0 : 0;
        bounces.push({ at: path.length, ground: ice ? 'ice' : back ? 'back' : ground, force: -vy });
        if (top < 0 && !ice) { path.push([x, 0, z]); y = 0; break; }
        const [up, keep] = (ice ? ICE : BOUNCE[ground]).map((k) => k * trick.roll), n = ice ? FLAT : c.slope(x, z);
        y = Math.max(top, 0) + R; vy = -vy * up;
        // Beim Power-Drall wirkt der Drall erst beim zweiten Aufkommen, und danach bremst ihn kein Aufsprung mehr
        const drive = trick.back ? 0 : s.spin.top, grip = trick.back && touches > 2 ? 0.85 : Math.max(0.1 * trick.roll, keep + drive * 0.24);
        // Drall greift beim ersten Aufsprung: rückwärts zieht den Ball zurück, vorwärts schiebt ihn weiter
        const pull = first ? drive * (ground === 'green' ? 4.2 : 2.6) * trick.roll : 0;
        vx = vx * grip - n.x * vy * 1.2 + fx * pull; vz = vz * grip - n.z * vy * 1.2 + fz * pull;
        // Power-Drall: Drall am Ball stellt ein, wie weit es zurückgeht
        if (back) { const v = back - s.spin.top * 1.8; vx = -fx * v; vz = -fz * v; vy = Math.max(vy, 0.8); }
        if (vy < 0.9) { rolling = true; vy = 0; }
      }
    } else {
      const ice = !!trick.ice && c.height(x, z) < 0, n = ice ? FLAT : c.slope(x, z), v = Math.hypot(vx, vz), stop = v > 1e-4 ? (ice ? ICE : BOUNCE[c.ground(x, z)])[2] / v : 0;
      vx += (-n.x * G * 0.62 - vx * stop) * DT;
      vz += (-n.z * G * 0.62 - vz * stop) * DT;
      x += vx * DT; z += vz * DT; y = c.height(x, z) + R;
      if (Math.hypot(x - pin.x, z - pin.z) < CUP.radius && v < CUP.speed) { holed = true; x = pin.x; z = pin.z; y = c.height(x, z) + R; break; }
      if (y < R) {
        if (!trick.ice || Math.hypot(vx, vz) < 1.2) { bounces.push({ at: path.length, ground: 'water', force: 3 }); y = 0; break; }
        y = R;
      }
      if (Math.hypot(vx, vz) < 0.14) break;
    }
    if (i % STEPS === 0) path.push([x, y, z]);
  }
  path.push([x, y, z]);
  if (land < 0) land = path.length - 1;
  const l = path[land];
  return { path, land, bounces, rest: { x, y, z, ground: c.ground(x, z) }, carry: Math.hypot(l[0] - s.x, l[2] - s.z), apex, holed, tree, hit };
}

/** Sucht Richtung und Kraft, damit der Ball am gewünschten Punkt aufkommt. Das ist die Hilfe für Einsteiger. */
export function solve(c: Course, from: { x: number; z: number }, to: { x: number; z: number }, club: Club, wind: Wind, spin: Spin = { top: 0, side: 0 }, extra: Pick<Shot, 'boost' | 'sure'> = {}): Shot {
  const want = Math.hypot(to.x - from.x, to.z - from.z), base = Math.atan2(to.x - from.x, -(to.z - from.z));
  let aim = base, power = 0.8;
  for (let i = 0; i < 7; i++) {
    let lo = 0.05, hi = 1;
    for (let k = 0; k < 11; k++) {
      power = (lo + hi) / 2;
      if (fly(c, { ...from, aim, power, club, spin, miss: 0, ...extra }, wind, true).carry < want) lo = power; else hi = power;
    }
    if (power > 0.998) power = 1;
    const f = fly(c, { ...from, aim, power, club, spin, miss: 0, ...extra }, wind, true), p = f.path[f.land];
    const off = Math.atan2(p[0] - from.x, -(p[2] - from.z)) - base;
    aim -= off;
    if (Math.abs(off) < 0.001) break;
  }
  return { ...from, aim, power, club, spin, miss: 0, ...extra };
}

/** Ort zur Zeit: weich zwischen den Bahnpunkten, unabhängig von der Bildrate. */
export function along(path: Point[], seconds: number, out: { set: (x: number, y: number, z: number) => unknown }): number {
  const k = Math.min(path.length - 1.0001, Math.max(0, seconds * RATE)), i = Math.floor(k), f = k - i, a = path[i], b = path[i + 1];
  out.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f);
  return k;
}
