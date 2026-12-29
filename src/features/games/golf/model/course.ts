import { clamp, fbm, mix, smooth } from './noise.ts';

/** Eine Bahn ist reine Beschreibung. Boden, Ballphysik, Karte und Bepflanzung lesen alle dieselben Funktionen. */
export type P = [number, number];
export interface Spot { x: number; z: number }
export const TEE = { x: 0, z: 0 };
export const PIN = { x: 25, z: -190 };
/** Loch: so nah und so langsam muss der Ball sein, damit er fällt. */
export const CUP = { radius: 0.28, speed: 2.7 };
export const PAR = 4;
/** Sicherer erster Schlag aufs Fairway und mutiger Schlag über die Bucht. */
export const SAFE: Spot = { x: -41, z: -84 };
export const LINE_UP: Spot = { x: PIN.x - 5, z: PIN.z + 13 };
export const AREA = { cx: 0, cz: -120, size: 440 };
export const WATER = 0;
const TEE_TOP = 10;

const WAY: P[] = [[-15, -30], [-34, -56], [-50, -94], [-46, -132], [-18, -166], [14, -186]];
const COAST: P[] = [[-26, 12], [-64, -58], [-70, -130], [-34, -192]];
const BACK: P[] = [[-140, -262], [10, -276], [104, -256]];
const WEST: P[] = [[-150, 20], [-156, -210]];
const BUNKERS = [
  { x: 5, z: -171.5, a: 8, b: 4.4, r: 0.55 },
  { x: 48.5, z: -183, a: 4.6, b: 7.6, r: -0.3 },
  { x: -68, z: -100, a: 5.5, b: 9, r: 0.2 },
];

function curve(points: P[], steps = 12): P[] {
  const out: P[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const f = (k: 0 | 1) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}
export const WAY_LINE = curve(WAY);

function toLine(x: number, z: number, line: P[]): number {
  let best = 1e9;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    const dx = bx - ax, dz = bz - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    const ex = x - ax - dx * t, ez = z - az - dz * t;
    best = Math.min(best, ex * ex + ez * ez);
  }
  return Math.sqrt(best);
}
function join(a: number, b: number, k: number): number {
  const h = clamp(0.5 + (0.5 * (a - b)) / k);
  return mix(b, a, h) + k * h * (1 - h);
}

/** Alle Abstände in Metern, innen positiv. */
export const fairwayAt = (x: number, z: number) => 12.5 + (fbm(x * 0.045, z * 0.045, 2) - 0.5) * 9 - toLine(x, z, WAY_LINE);
export function greenAt(x: number, z: number): number {
  const a = Math.atan2(z - PIN.z, x - PIN.x);
  return 17.5 + Math.sin(a * 2 + 0.6) * 1.8 + Math.sin(a * 3) * 0.9 - Math.hypot(x - PIN.x - 1.5, z - PIN.z + 2);
}
export function teeAt(x: number, z: number): number {
  const qx = Math.abs(x) - 5.2, qz = Math.abs(z - 1.4) - 5.4;
  return 1.6 - Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) - Math.min(Math.max(qx, qz), 0);
}
export function bunkerAt(x: number, z: number): number {
  let best = -99;
  for (const b of BUNKERS) {
    const c = Math.cos(b.r), s = Math.sin(b.r);
    const px = (x - b.x) * c + (z - b.z) * s, pz = -(x - b.x) * s + (z - b.z) * c;
    const a = Math.atan2(pz / b.b, px / b.a);
    const k = Math.hypot(px / b.a, pz / b.b) / (1 + 0.13 * Math.sin(a * 3 + b.x));
    best = Math.max(best, (1 - k) * Math.min(b.a, b.b));
  }
  return best;
}
export function landAt(x: number, z: number): number {
  let d = 27 - Math.hypot(x - 1, (z - 10) * 0.9);
  d = join(d, 36 - toLine(x, z, COAST), 14);
  d = join(d, 36 - Math.hypot(x - 26, z + 194), 10);
  d = join(d, 46 - toLine(x, z, BACK), 18);
  d = join(d, 62 - toLine(x, z, WEST), 16);
  return d + (fbm(x * 0.05 + 4, z * 0.05, 3) - 0.5) * 11;
}

export function heightAt(x: number, z: number): number {
  const d = landAt(x, z);
  let h = d < 0 ? Math.max(-7, d * 0.24) : 0.1 * Math.min(d, 6) + 2.3 * smooth(3, 17, d);
  const green = greenAt(x, z), tee = teeAt(x, z), way = fairwayAt(x, z);
  const free = smooth(3, 46, Math.min(-way, -green, Math.hypot(x, z) - 12));
  const inland = smooth(8, 46, d);
  h += free * inland * (3 + 24 * fbm(x * 0.017 + 8, z * 0.017 + 3, 3) * smooth(-40, -120, x + (z + 240) * -0.1 - 0) + 13 * smooth(-205, -262, z));
  h += (fbm(x * 0.06, z * 0.06, 2) - 0.5) * 1.6 * smooth(4, 16, d);
  h += TEE_TOP * 0.72 * smooth(27, 10, Math.hypot(x, z * 0.92));
  h = mix(h, TEE_TOP, smooth(-4, 0.2, tee));
  const swell = Math.sin(x * 0.16 + 1) * 0.28 + Math.sin(z * 0.2 + x * 0.09) * 0.24;
  h = mix(h, 5.6 + 0.1 * (PIN.z - z) + swell, smooth(-10, 0, green));
  const sand = bunkerAt(x, z);
  h += 0.42 * smooth(-2.4, -0.3, sand) * smooth(0.6, -0.3, sand) - 1.05 * smooth(-0.2, 2.6, sand);
  if (sand > -3) h = Math.max(h, mix(-1, 0.75, smooth(-3, -0.5, sand)));
  return h;
}

export type Ground = 'green' | 'fairway' | 'tee' | 'bunker' | 'rough' | 'beach' | 'water';
export function groundAt(x: number, z: number): Ground {
  if (heightAt(x, z) < WATER) return 'water';
  if (greenAt(x, z) > 0) return 'green';
  if (teeAt(x, z) > 0) return 'tee';
  if (bunkerAt(x, z) > 0) return 'bunker';
  if (fairwayAt(x, z) > 0) return 'fairway';
  return landAt(x, z) < 6 ? 'beach' : 'rough';
}
export function slopeAt(x: number, z: number): { x: number; z: number } {
  const e = 0.6;
  return { x: (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), z: (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e) };
}
