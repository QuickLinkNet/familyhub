import { POSES } from './figure';
import type { Pose } from './figure';
import type { JoyId } from './looks';
import type { Key } from './motion';
import { v3 } from './parts';

/** Eine Siegerpose. Ohne `keys` steht die Figur mit erhobenen Armen da, sonst läuft die Bewegung im Kreis. */
export interface Joy {
  first: () => Pose;
  keys?: () => Key[];
  frames: number;
  /** So lange dauert ein Durchgang. */
  seconds: number;
  /** Drehung um sich selbst und Höhe des Sprungs, `t` in Sekunden. */
  turn?: (t: number) => number;
  hop: (t: number) => number;
}
const bounce = (t: number, pace: number, high: number) => Math.abs(Math.sin(t * pace)) * high;
/** Haltungen gleichmäßig verteilt, am Ende wieder die erste. */
const round = (...poses: Pose[]): Key[] => [...poses, poses[0]].map((pose, i) => ({ at: i / poses.length, pose }));
/** Jubelnd, der Schläger bleibt in der rechten Hand. `dir`: wohin er zeigt. */
const happy = (dir: [number, number, number], pose: Partial<Pose> & Pick<Pose, 'handR'>): Pose => ({ ...POSES.cheer(), club: { from: pose.handR, to: pose.handR.clone().add(v3(...dir)) }, ...pose });

/** Arme hoch und hüpfen: das kann jede Figur. */
const LEAP: Joy = { first: POSES.triumph, frames: 0, seconds: 1, hop: (t) => bounce(t, 6.5, 0.38) * Math.max(0.15, 1 - t * 0.3) };

const bow = () => happy([-0.7, 0.12, -0.4], { lean: 0.86, bend: 0.03, handL: v3(-0.02, 0.5, 0.36), handR: v3(-0.5, 0.74, -0.1), footR: v3(-0.12, 0, -0.14), head: { yaw: 0, pitch: 0.55, tilt: 0 } });
const wide = () => happy([-0.4, 0.8, 0], { lean: -0.06, handL: v3(0.56, 1.1, 0.16), handR: v3(-0.56, 1.1, 0.16), footR: v3(-0.12, 0, -0.1), head: { yaw: 0, pitch: -0.14, tilt: 0 } });

const plane = (s: number) => happy([-1, s * -0.3, 0], { lean: 0.34, bend: 0.03, handL: v3(0.62, 0.86 + s * 0.26, 0.02), handR: v3(-0.62, 0.86 - s * 0.26, 0.02), footL: v3(0.12, s < 0 ? 0.1 : 0, -0.04), footR: v3(-0.12, s > 0 ? 0.1 : 0, -0.04), head: { yaw: 0, pitch: -0.2, tilt: s * 0.3 } });

/** Ein Arm zeigt nach oben, die andere Hand sitzt an der Hüfte. `s`: welche Seite. */
const disco = (s: number) => {
  const base = { twist: s * -0.34, lean: 0, bend: 0.02, head: { yaw: s * 0.4, pitch: -0.16, tilt: s * 0.14 } };
  return s > 0 ? happy([-0.7, -0.5, 0.2], { ...base, handL: v3(0.46, 1.4, 0.16), handR: v3(-0.27, 0.5, 0.06), footR: v3(-0.2, 0.02, 0.02) })
    : happy([-0.4, 0.8, 0], { ...base, handL: v3(0.27, 0.5, 0.06), handR: v3(-0.46, 1.4, 0.16), footL: v3(0.2, 0.02, 0.02) });
};
const groove = (s: number) => happy([-0.8, 0.1, 0.3], { lean: 0.06, bend: 0.07, twist: s * 0.12, handL: v3(0.2, 0.62, 0.34), handR: v3(-0.2, 0.62, 0.34), head: { yaw: 0, pitch: 0.06, tilt: 0 } });

/** Der Schläger wird zur Gitarre. `k`: wo die Hand über die Saiten streicht. */
const rock = (k: number) => happy([0, 0, 0], {
  lean: -0.04 + k * 0.1, bend: 0.05, twist: -0.12, handL: v3(0.42, 0.86, 0.32), handR: v3(-0.05, 0.66 + k * 0.14, 0.42), footL: v3(0.2, 0, 0.06), footR: v3(-0.2, 0, -0.04),
  head: { yaw: 0.1, pitch: 0.12 - k * 0.24, tilt: 0.1 }, club: { from: v3(0.44, 0.88, 0.3), to: v3(-0.2, 0.62, 0.36) },
});

const JOYS: Record<JoyId, Joy> = {
  verbeugung: { first: wide, keys: () => [{ at: 0, pose: wide() }, { at: 0.3, pose: bow() }, { at: 0.55, pose: bow() }, { at: 0.8, pose: wide() }, { at: 1, pose: wide() }], frames: 13, seconds: 2.5, hop: () => 0 },
  flieger: { first: () => plane(1), keys: () => round(plane(1), plane(-1)), frames: 9, seconds: 1.5, turn: (t) => Math.sin(t * 2.1) * 0.6, hop: (t) => bounce(t, 4.2, 0.16) },
  disco: { first: () => disco(1), keys: () => round(disco(1), groove(1), disco(-1), groove(-1)), frames: 13, seconds: 1.5, hop: (t) => bounce(t, 4.19, 0.06) },
  gitarre: { first: () => rock(1), keys: () => round(rock(1), rock(-1)), frames: 7, seconds: 0.42, turn: (t) => Math.sin(t * 1.3) * 0.3, hop: (t) => (t % 2.2 < 0.5 ? 0.42 * Math.sin(Math.PI * ((t % 2.2) / 0.5)) : 0) },
};
export const joyOf = (id?: JoyId): Joy => (id ? JOYS[id] : LEAP);
