import { POSES, puttPose } from './figure';
import type { Pose } from './figure';
import type { SwingId } from './looks';
import type { Key } from './motion';
import { v3 } from './parts';

/** Zeitpunkte im Schwung (Sekunden): ausholen, halten, treffen, ausschwingen. */
export const SWING = { up: 0.55, hold: 0.62, hit: 0.84, end: 1.3 };
/** Der Putt ist ein kurzes Pendel. */
export const STROKE = { hold: 0.5, hit: 0.72, end: 1.15 };
/** Stelle in der Bewegung, an der der Schläger den Ball trifft. */
const IMPACT = 0.72;
const ease = (k: number) => k * k * (3 - 2 * k), part = (u: number) => Math.max(0, (u - IMPACT - 0.03) / (1 - IMPACT - 0.03));

/**
 * Ein Schwung. Ausholen und Ausschwingen darf jeder anders, getroffen wird immer zur selben Zeit: sonst liefe das Spiel
 * auf jedem Gerät anders, und ein Schwung wäre besser als der andere.
 */
export interface Swing {
  keys: () => Key[];
  /** Ende der Bewegung in Sekunden, wenn sie nach dem Treffer länger dauert. */
  end?: number;
  /** Drehung um sich selbst und Höhe des Sprungs. `k` läuft nach dem Treffer von 0 bis 1. */
  turn?: (k: number) => number;
  lift?: (k: number) => number;
}
/** Von Ausholen bis Ausschwingen: bei allen dieselben Stellen. */
const through = (address: Pose, back: Pose, top: Pose, down: Pose, follow: Pose, finish: Pose, impact = POSES.impact()): Key[] => [
  { at: 0, pose: { ...address, mood: 'smile' } }, { at: 0.24, pose: back }, { at: 0.5, pose: top }, { at: 0.63, pose: down }, { at: IMPACT, pose: impact }, { at: 0.84, pose: follow }, { at: 1, pose: finish },
];
const CLASSIC: Swing = { keys: () => through(POSES.address(), POSES.back(), POSES.top(), POSES.down(), POSES.follow(), POSES.finish()) };
const HIP = v3(0.25, 0.5, 0.03);

const SWINGS: Record<SwingId, Swing> = {
  /** Eine Hand an der Hüfte, der Schläger landet auf der Schulter. */
  laessig: {
    end: 1.45,
    keys: () => through(
      { ...POSES.address(), lean: 0.12, handL: HIP, handR: v3(-0.02, 0.5, 0.33), footL: v3(0.2, 0, 0.06), club: { from: v3(-0.015, 0.56, 0.31), to: v3(-0.12, 0.045, 0.62) } },
      { ...POSES.back(), lean: 0.1, handL: HIP, handR: v3(-0.34, 0.66, 0.26), club: { from: v3(-0.31, 0.7, 0.26), to: v3(-0.92, 0.62, 0.3) } },
      { ...POSES.top(), lean: 0.02, twist: -0.5, handL: HIP, handR: v3(-0.5, 1.06, 0.06), club: { from: v3(-0.49, 1.03, 0.08), to: v3(-0.66, 1.68, -0.1) } },
      { ...POSES.down(), lean: 0.12, handL: HIP, handR: v3(-0.34, 0.66, 0.28), club: { from: v3(-0.32, 0.7, 0.28), to: v3(-0.94, 0.8, 0.24) } },
      { ...POSES.follow(), twist: 0.5, handL: HIP, handR: v3(0.34, 0.78, 0.34), club: { from: v3(0.32, 0.76, 0.34), to: v3(0.88, 1.02, 0.46) } },
      { ...POSES.lean(), lean: -0.08, twist: 0.3, handL: HIP, handR: v3(-0.2, 0.82, 0.24), footR: v3(-0.04, 0.02, 0.13), head: { yaw: 0.95, pitch: -0.12, tilt: 0.12 }, club: { from: v3(-0.2, 0.79, 0.25), to: v3(-0.42, 1.3, -0.12) } },
      { ...POSES.impact(), lean: 0.14, handL: HIP, handR: v3(0.02, 0.5, 0.34), club: { from: v3(0.03, 0.57, 0.31), to: v3(0.02, 0.045, 0.66) } },
    ),
  },
  /** Der Schwung reißt die Figur mit: einmal ganz herum. */
  wirbel: {
    end: 1.95, turn: (k) => 2 * Math.PI * ease(k), lift: (k) => 0.3 * Math.sin(Math.PI * Math.min(1, k * 1.15)),
    keys: () => through(
      POSES.address(), { ...POSES.back(), twist: -0.6 }, { ...POSES.top(), twist: -1.05, footL: v3(0.17, 0.06, 0.03) }, POSES.down(),
      { ...POSES.follow(), mood: 'cheer', twist: 0.5, handL: v3(0.42, 0.86, 0.24), handR: v3(0.36, 0.8, 0.3), footR: v3(-0.12, 0.12, -0.12), club: { from: v3(0.4, 0.84, 0.26), to: v3(1.02, 0.94, 0.4) } },
      { ...POSES.hero(), handL: v3(0.42, 1.12, 0.14), handR: v3(-0.44, 1.02, 0.14), head: { yaw: 0.8, pitch: -0.14, tilt: 0.1 }, club: { from: v3(-0.44, 1, 0.14), to: v3(-0.94, 1.36, 0.1) } },
    ),
  },
  /** Schläger senkrecht nach oben, tief in die Knie, und nach dem Treffer ein Luftsprung. */
  donner: {
    end: 1.7, lift: (k) => 0.5 * Math.sin(Math.PI * Math.min(1, k * 1.05)),
    keys: () => through(
      { ...POSES.address(), bend: 0.07, footL: v3(0.2, 0, 0.02), footR: v3(-0.2, 0, -0.02) },
      { ...POSES.back(), bend: 0.09, footL: v3(0.2, 0, 0.02), footR: v3(-0.2, 0, -0.02), handL: v3(-0.3, 0.78, 0.3), handR: v3(-0.36, 0.76, 0.28), club: { from: v3(-0.29, 0.8, 0.3), to: v3(-0.7, 1.3, 0.3) } },
      { ...POSES.top(), lean: -0.06, bend: 0.12, twist: -0.4, footL: v3(0.2, 0, 0.03), footR: v3(-0.2, 0, -0.03), handL: v3(-0.4, 1.24, 0.16), handR: v3(-0.44, 1.3, 0.12), head: { yaw: 0.1, pitch: 0.04, tilt: -0.06 }, club: { from: v3(-0.41, 1.22, 0.16), to: v3(-0.44, 1.92, 0.02) } },
      { ...POSES.down(), bend: 0.12, lean: 0.34, footL: v3(0.2, 0, 0.02), footR: v3(-0.2, 0, -0.02) },
      { ...POSES.follow(), mood: 'cheer', lean: 0.3, bend: 0.1, twist: 0.6, footL: v3(0.2, 0, 0.02), footR: v3(-0.22, 0, 0) },
      { ...POSES.triumph(), footL: v3(0.2, 0.06, 0.06), footR: v3(-0.2, 0.02, -0.1), handL: v3(0.42, 1.2, 0.14), head: { yaw: 0.9, pitch: -0.16, tilt: 0.08 } },
      { ...POSES.impact(), bend: 0.1, lean: 0.36, footL: v3(0.2, 0, 0.02), footR: v3(-0.2, 0, -0.02) },
    ),
  },
};
export const swingOf = (id?: SwingId): Swing => (id ? SWINGS[id] : CLASSIC);

/** Welche Haltung gehört zu welcher Sekunde? */
export function swingAt(s: number, end = SWING.end): number {
  if (s < SWING.up) return 0.5 * ease(s / SWING.up);
  if (s < SWING.hold) return 0.5;
  if (s < SWING.hit) return 0.5 + (IMPACT - 0.5) * ((s - SWING.hold) / (SWING.hit - SWING.hold)) ** 1.7;
  const k = Math.min(1, (s - SWING.hit) / (end - SWING.hit));
  return IMPACT + (1 - IMPACT) * (1 - (1 - k) ** 2.2);
}
/** Drehung und Sprunghöhe zur Stelle `u` der Bewegung. */
export const extraAt = ({ turn, lift }: Swing, u: number) => ({ turn: turn?.(part(u)) ?? 0, lift: lift?.(part(u)) ?? 0 });

export function strokeAt(s: number): number {
  if (s < STROKE.hold) return 0.2 * ease(s / STROKE.hold);
  if (s < STROKE.hit) return 0.2 + 0.14 * ((s - STROKE.hold) / (STROKE.hit - STROKE.hold)) ** 1.5;
  return 0.34 + 0.16 * ease(Math.min(1, (s - STROKE.hit) / (STROKE.end - STROKE.hit)));
}
/** Putten von 0 bis 0.5, danach geht es in den Jubel über. */
export const puttKeys = (joy: Pose): Key[] => [{ at: 0, pose: puttPose(0) }, { at: 0.2, pose: puttPose(-0.17) }, { at: 0.5, pose: puttPose(0.2) }, { at: 1, pose: joy }];
