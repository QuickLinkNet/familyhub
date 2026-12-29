import type { Boost } from './boost.ts';
import { WATER } from './course.ts';
import type { Ground, P, Spot } from './course.ts';
import type { Decor } from './decor.ts';
import type { Mover } from './movers.ts';
import { clamp, fbm, mix, smooth } from './noise.ts';

export type HoleId = 'riesenmuehle' | 'ballonkueste' | 'muehlenbucht';
interface Bunker { x: number; z: number; a: number; b: number; r: number }

/** Eine Bahn ist reine Beschreibung. Boden, Ballphysik, Karte und Bepflanzung lesen alle dieselben Angaben. */
export interface HoleSpec {
  id: HoleId;
  number: number;
  name: string;
  /** Ein Satz für die Auswahl vor dem Spiel. */
  hint: string;
  par: number;
  pin: Spot;
  /** Sicherer erster Schlag und mutiger Schlag für den Caddie am Abschlag. */
  safe: Spot;
  bold: Spot & { boost?: Boost };
  /** Quadrat, das berechnet und gezeichnet wird. */
  area: { cx: number; cz: number; size: number };
  /** Ausschnitt der kleinen Karte, immer im Verhältnis 2 zu 3. */
  map: { x0: number; x1: number; z0: number; z1: number };
  /** So weit darf man sich am Abschlag nach links und rechts drehen. */
  turn: P;
  /** Mittellinie des Fairways und halbe Breite. */
  way: P[];
  width: number;
  green: { radius: number; dx: number; dz: number };
  bunkers: Bunker[];
  teeTop: number;
  /** Höhe des Grüns ohne die sanften Wellen. */
  plateau: (x: number, z: number) => number;
  /** Hügel abseits der Spielbahn. */
  hills: (x: number, z: number) => number;
  /** Abstand zum Ufer in Metern, innen positiv, noch ohne das Gezacke. */
  shore: (x: number, z: number) => number;
  /** Drei Plätze für „Wer kommt am nächsten ran?“ */
  near: Spot[];
  movers: Mover[];
  decor: Decor;
}

/** Alle Abstände in Metern, innen positiv. */
export interface Hole extends HoleSpec {
  /** Punkte entlang des Fairways, vom Abschlag zum Grün. */
  line: P[];
  fairwayAt: (x: number, z: number) => number;
  greenAt: (x: number, z: number) => number;
  teeAt: (x: number, z: number) => number;
  bunkerAt: (x: number, z: number) => number;
  landAt: (x: number, z: number) => number;
  heightAt: (x: number, z: number) => number;
  groundAt: (x: number, z: number) => Ground;
}

/** Weiche Linie durch alle Punkte. */
export function curve(points: P[], steps = 12): P[] {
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

/** Abstand zu einem Linienzug. */
export function toLine(x: number, z: number, line: P[]): number {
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
/** Zwei Landstücke weich verbinden. */
export function join(a: number, b: number, k: number): number {
  const h = clamp(0.5 + (0.5 * (a - b)) / k);
  return mix(b, a, h) + k * h * (1 - h);
}

export function buildHole(spec: HoleSpec): Hole {
  const { pin, green, bunkers, teeTop } = spec, line = curve(spec.way);
  const fairwayAt = (x: number, z: number) => spec.width + (fbm(x * 0.045, z * 0.045, 2) - 0.5) * 9 - toLine(x, z, line);
  const greenAt = (x: number, z: number) => {
    const a = Math.atan2(z - pin.z, x - pin.x);
    return green.radius + Math.sin(a * 2 + 0.6) * 1.8 + Math.sin(a * 3) * 0.9 - Math.hypot(x - pin.x - green.dx, z - pin.z + green.dz);
  };
  const teeAt = (x: number, z: number) => {
    const qx = Math.abs(x) - 5.2, qz = Math.abs(z - 1.4) - 5.4;
    return 1.6 - Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) - Math.min(Math.max(qx, qz), 0);
  };
  const bunkerAt = (x: number, z: number) => {
    let best = -99;
    for (const b of bunkers) {
      const c = Math.cos(b.r), s = Math.sin(b.r);
      const px = (x - b.x) * c + (z - b.z) * s, pz = -(x - b.x) * s + (z - b.z) * c;
      const a = Math.atan2(pz / b.b, px / b.a);
      const k = Math.hypot(px / b.a, pz / b.b) / (1 + 0.13 * Math.sin(a * 3 + b.x));
      best = Math.max(best, (1 - k) * Math.min(b.a, b.b));
    }
    return best;
  };
  const landAt = (x: number, z: number) => spec.shore(x, z) + (fbm(x * 0.05 + 4, z * 0.05, 3) - 0.5) * 11;
  const heightAt = (x: number, z: number) => {
    const d = landAt(x, z);
    let h = d < 0 ? Math.max(-7, d * 0.24) : 0.1 * Math.min(d, 6) + 2.3 * smooth(3, 17, d);
    const onGreen = greenAt(x, z), tee = teeAt(x, z), way = fairwayAt(x, z);
    const free = smooth(3, 46, Math.min(-way, -onGreen, Math.hypot(x, z) - 12));
    const inland = smooth(8, 46, d);
    h += free * inland * spec.hills(x, z);
    h += (fbm(x * 0.06, z * 0.06, 2) - 0.5) * 1.6 * smooth(4, 16, d);
    h += teeTop * 0.72 * smooth(27, 10, Math.hypot(x, z * 0.92));
    h = mix(h, teeTop, smooth(-4, 0.2, tee));
    const swell = Math.sin(x * 0.16 + 1) * 0.28 + Math.sin(z * 0.2 + x * 0.09) * 0.24;
    h = mix(h, spec.plateau(x, z) + swell, smooth(-10, 0, onGreen));
    const sand = bunkerAt(x, z);
    h += 0.42 * smooth(-2.4, -0.3, sand) * smooth(0.6, -0.3, sand) - 1.05 * smooth(-0.2, 2.6, sand);
    if (sand > -3) h = Math.max(h, mix(-1, 0.75, smooth(-3, -0.5, sand)));
    return h;
  };
  return {
    ...spec, line, fairwayAt, greenAt, teeAt, bunkerAt, landAt, heightAt,
    groundAt: (x, z) => {
      if (heightAt(x, z) < WATER) return 'water';
      if (greenAt(x, z) > 0) return 'green';
      if (teeAt(x, z) > 0) return 'tee';
      if (bunkerAt(x, z) > 0) return 'bunker';
      if (fairwayAt(x, z) > 0) return 'fairway';
      return landAt(x, z) < 6 ? 'beach' : 'rough';
    },
  };
}
