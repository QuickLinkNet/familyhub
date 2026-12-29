import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { soft } from '../world/soft';
import { buildHead } from './head';
import type { Look, Mood } from './looks';
import { ball, bent, lathe, limb, moved, tint, v3 } from './parts';

/** Haltung: Die Figur schaut nach +z, links ist +x. Alle Maße in Figurgrößen. */
export interface Pose {
  mood: Mood; lean: number; twist: number; bend: number;
  handL: THREE.Vector3; handR: THREE.Vector3; footL: THREE.Vector3; footR: THREE.Vector3;
  head: { yaw: number; pitch: number; tilt: number };
  club?: { from: THREE.Vector3; to: THREE.Vector3 };
}

export const POSES = {
  address: (k = 0): Pose => ({
    mood: 'focus', lean: 0.26, twist: k, bend: 0.03, handL: v3(0.035, 0.5, 0.31), handR: v3(-0.035, 0.46, 0.33), footL: v3(0.17, 0, 0), footR: v3(-0.17, 0, 0),
    head: { yaw: 0.42, pitch: 0.12, tilt: -0.08 }, club: { from: v3(0.045, 0.56, 0.29), to: v3(-0.12, 0.045, 0.62) },
  }),
  top: (): Pose => ({
    mood: 'smile', lean: 0.16, twist: -0.7, bend: 0.03, handL: v3(-0.4, 0.98, 0.08), handR: v3(-0.44, 1.04, 0.02), footL: v3(0.17, 0, 0), footR: v3(-0.17, 0, 0),
    head: { yaw: -0.12, pitch: 0.1, tilt: 0.05 }, club: { from: v3(-0.4, 0.95, 0.1), to: v3(-0.5, 1.74, -0.36) },
  }),
  back: (): Pose => ({
    mood: 'smile', lean: 0.24, twist: -0.36, bend: 0.03, handL: v3(-0.22, 0.6, 0.31), handR: v3(-0.28, 0.57, 0.3), footL: v3(0.17, 0, 0), footR: v3(-0.17, 0, 0),
    head: { yaw: 0.16, pitch: 0.18, tilt: 0 }, club: { from: v3(-0.21, 0.65, 0.3), to: v3(-0.8, 0.44, 0.4) },
  }),
  down: (): Pose => ({
    mood: 'smile', lean: 0.24, twist: -0.2, bend: 0.05, handL: v3(-0.24, 0.66, 0.3), handR: v3(-0.3, 0.64, 0.28), footL: v3(0.17, 0, 0), footR: v3(-0.17, 0, 0),
    head: { yaw: 0.06, pitch: 0.2, tilt: 0.04 }, club: { from: v3(-0.23, 0.7, 0.29), to: v3(-0.86, 0.86, 0.2) },
  }),
  impact: (): Pose => ({
    mood: 'smile', lean: 0.26, twist: 0.28, bend: 0.02, handL: v3(0.07, 0.52, 0.32), handR: v3(0.0, 0.48, 0.34), footL: v3(0.17, 0, 0), footR: v3(-0.17, 0.01, 0.01),
    head: { yaw: 0.02, pitch: 0.24, tilt: 0.06 }, club: { from: v3(0.08, 0.58, 0.3), to: v3(0.02, 0.045, 0.66) },
  }),
  follow: (): Pose => ({
    mood: 'smile', lean: 0.12, twist: 0.86, bend: 0, handL: v3(0.36, 0.74, 0.26), handR: v3(0.32, 0.69, 0.3), footL: v3(0.17, 0, 0), footR: v3(-0.14, 0.03, 0.02),
    head: { yaw: 0.7, pitch: 0.04, tilt: 0.02 }, club: { from: v3(0.35, 0.72, 0.27), to: v3(0.9, 0.98, 0.42) },
  }),
  finish: (): Pose => ({
    mood: 'smile', lean: -0.06, twist: 1.25, bend: 0, handL: v3(0.36, 1.0, -0.12), handR: v3(0.33, 0.95, -0.02), footL: v3(0.17, 0, 0), footR: v3(-0.12, 0.05, 0.02),
    head: { yaw: 1.35, pitch: -0.16, tilt: 0 }, club: { from: v3(0.37, 0.98, -0.06), to: v3(-0.22, 1.32, -0.46) },
  }),
  cheer: (): Pose => ({
    mood: 'cheer', lean: -0.05, twist: 0, bend: 0, handL: v3(0.34, 1.33, 0.06), handR: v3(-0.36, 1.28, 0.1), footL: v3(0.13, 0, 0), footR: v3(-0.13, 0, 0), head: { yaw: 0, pitch: -0.1, tilt: 0.1 },
  }),
  cheer2: (): Pose => ({
    mood: 'cheer', lean: 0.02, twist: 0.12, bend: 0, handL: v3(0.44, 1.16, 0.12), handR: v3(-0.3, 1.36, 0.04), footL: v3(0.14, 0, 0), footR: v3(-0.14, 0, 0), head: { yaw: 0.12, pitch: -0.06, tilt: -0.12 },
  }),
  triumph: (): Pose => ({
    mood: 'smile', lean: -0.08, twist: 0.1, bend: 0, handL: v3(0.36, 1.3, 0.08), handR: v3(-0.37, 1.27, 0.1), footL: v3(0.16, 0, 0), footR: v3(-0.16, 0, 0),
    head: { yaw: 0.35, pitch: -0.14, tilt: 0.08 }, club: { from: v3(-0.37, 1.24, 0.1), to: v3(-0.62, 1.84, 0.02) },
  }),
  /** Großer Auftritt vor einem Spezialschlag: Schläger hoch, Faust nach vorn. */
  hero: (): Pose => ({
    mood: 'cheer', lean: 0.12, twist: 0.3, bend: 0.03, handL: v3(0.26, 0.84, 0.44), handR: v3(-0.44, 1.18, 0.12), footL: v3(0.25, 0, 0.12), footR: v3(-0.25, 0, -0.08),
    head: { yaw: 0.12, pitch: -0.04, tilt: -0.1 }, club: { from: v3(-0.44, 1.14, 0.12), to: v3(-0.78, 1.74, 0.3) },
  }),
  lean2: (): Pose => ({
    mood: 'smile', lean: 0.02, twist: -0.02, bend: 0.012, handL: v3(0.29, 0.52, 0.08), handR: v3(-0.3, 0.61, 0.18), footL: v3(0.12, 0, 0), footR: v3(-0.12, 0, 0.04), head: { yaw: -0.1, pitch: 0.02, tilt: 0.06 },
    club: { from: v3(-0.3, 0.65, 0.18), to: v3(-0.36, 0.04, 0.28) },
  }),
  point2: (): Pose => ({
    mood: 'smile', lean: 0.04, twist: 0.3, bend: 0.01, handL: v3(0.55, 1.04, 0.1), handR: v3(-0.24, 0.52, 0.12), footL: v3(0.12, 0, 0), footR: v3(-0.13, 0, 0), head: { yaw: 0.5, pitch: -0.1, tilt: -0.05 },
  }),
  lean: (): Pose => ({
    mood: 'smile', lean: 0, twist: 0.1, bend: 0, handL: v3(0.27, 0.5, 0.1), handR: v3(-0.3, 0.62, 0.18), footL: v3(0.12, 0, 0), footR: v3(-0.12, 0, 0.04), head: { yaw: 0.1, pitch: -0.02, tilt: -0.1 },
    club: { from: v3(-0.3, 0.66, 0.18), to: v3(-0.36, 0.04, 0.28) },
  }),
  point: (): Pose => ({
    mood: 'smile', lean: 0, twist: 0.15, bend: 0, handL: v3(0.52, 0.92, 0.12), handR: v3(-0.23, 0.47, 0.06), footL: v3(0.12, 0, 0), footR: v3(-0.13, 0, 0), head: { yaw: 0.35, pitch: -0.05, tilt: 0.05 },
  }),
};

/** Putten: tief über dem Ball, der Schläger pendelt nur ein kleines Stück. */
export const puttPose = (k: number): Pose => ({
  mood: 'smile', lean: 0.32, twist: k * 0.5, bend: 0.045, handL: v3(0.03 + k * 0.62, 0.46, 0.33), handR: v3(-0.03 + k * 0.62, 0.41, 0.35), footL: v3(0.15, 0, 0), footR: v3(-0.15, 0, 0),
  head: { yaw: 0.2, pitch: 0.24, tilt: -0.04 }, club: { from: v3(0.035 + k * 0.6, 0.52, 0.31), to: v3(-0.09 + k * 1.5, 0.045 + k * k * 0.9, 0.63) },
});

/** Der Kopf ist in jeder Haltung gleich und wird nur einmal gebaut. */
const heads = new Map<string, THREE.BufferGeometry>();
function headOf(look: Look, mood: Mood): THREE.BufferGeometry {
  const key = [look.name, look.hat, look.hatTone, mood].join(' ');
  if (!heads.has(key)) heads.set(key, mergeGeometries(buildHead(look, mood))!);
  return heads.get(key)!;
}

export function figureGeometry(look: Look, pose: Pose): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const hipY = 0.42 - pose.bend;
  const torso = new THREE.Matrix4().makeTranslation(0, hipY, 0).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pose.lean, pose.twist * 0.8, 0, 'XYZ')));
  const at = (x: number, y: number, z: number) => v3(x, y, z).applyMatrix4(torso);

  // Rumpf, Kragen, Gürtel
  parts.push(moved(tint(lathe([[0.02, -0.04], [0.152, -0.02], [0.155, 0.08], [0.168, 0.2], [0.176, 0.3], [0.135, 0.385], [0.06, 0.42]]).scale(1.06, 1, 0.86), look.top[0], look.top[1]), torso));
  parts.push(moved(tint(new THREE.TorusGeometry(0.083, 0.027, 8, 20).rotateX(Math.PI / 2 + 0.18).translate(0, 0.392, 0.008), look.trim), torso));
  parts.push(moved(tint(new THREE.TorusGeometry(0.158, 0.02, 8, 26).rotateX(Math.PI / 2).scale(1.06, 1, 0.9).translate(0, 0.035, 0), look.trim), torso));
  for (const y of [0.17, 0.24, 0.31]) parts.push(moved(tint(ball(0.0125, v3(0, y, 0.147 + (0.31 - y) * -0.02), [1, 1, 0.6], 8), look.trim), torso));
  const hip = new THREE.Matrix4().makeTranslation(0, hipY, 0).multiply(new THREE.Matrix4().makeRotationY(pose.twist * 0.35));
  if (look.skirt) parts.push(moved(tint(lathe([[0.272, -0.19], [0.235, -0.11], [0.185, -0.03], [0.15, 0.03]], 26, 13), look.bottom[0], look.bottom[1]), hip), moved(tint(lathe([[0.02, -0.15], [0.15, -0.14], [0.17, -0.08], [0.14, -0.02]]), look.bottom[0]), hip));
  else parts.push(moved(tint(ball(0.168, v3(0, -0.02, 0), [1.04, 0.72, 0.9]), look.bottom[0], look.bottom[1]), hip));

  // Beine
  for (const [foot, s] of [[pose.footL, 1], [pose.footR, -1]] as const) {
    const top = v3(s * 0.085, hipY - 0.03, 0), ankle = foot.clone().add(v3(0, 0.09, -0.012)), knee = v3(s * 0.012, 0, 0.03 + pose.bend);
    const leg = bent(top, ankle, knee);
    parts.push(tint(limb(leg, [0.07, 0.05]), look.skin[0], look.skin[1]));
    if (!look.skirt) { const end = top.clone().lerp(ankle, 0.62).add(knee); parts.push(tint(limb([top, top.clone().lerp(end, 0.5).add(v3(s * 0.008, 0, 0.004)), end], [0.098, 0.103]), look.bottom[0], look.bottom[1])); }
    parts.push(tint(limb([ankle.clone().add(v3(0, 0.085, 0.006)), ankle], [0.059, 0.056], 4), '#ffffff'), tint(new THREE.TorusGeometry(0.053, 0.013, 6, 16).rotateX(Math.PI / 2).translate(ankle.x, ankle.y + 0.078, ankle.z + 0.006), look.accent));
    parts.push(tint(ball(0.1, foot.clone().add(v3(s * 0.008, 0.062, 0.045)), [0.86, 0.64, 1.38]), look.shoes), tint(ball(0.1, foot.clone().add(v3(s * 0.008, 0.026, 0.045)), [0.92, 0.26, 1.46]), '#fff7ea'));
  }
  // Arme
  for (const [hand, s] of [[pose.handL, 1], [pose.handR, -1]] as const) {
    const shoulder = at(s * 0.158, 0.335, 0), out = v3(s * 0.07, -0.03, -0.03);
    const arm = bent(shoulder, hand, out);
    parts.push(tint(limb(arm, [0.054, 0.043]), look.skin[0], look.skin[1]));
    const end = shoulder.clone().lerp(hand, 0.4).add(out.clone().multiplyScalar(0.92));
    parts.push(tint(limb([shoulder.clone().lerp(at(0, 0.3, 0), 0.25), shoulder, end], [0.075, 0.078]), look.top[1], look.top[0]));
    const dir = end.clone().sub(shoulder).normalize();
    parts.push(tint(new THREE.TorusGeometry(0.071, 0.016, 7, 18).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), dir)).translate(end.x, end.y, end.z), look.trim));
    const glove = s === 1 && pose.club ? '#ffffff' : null;
    parts.push(tint(ball(0.06, hand, [1, 0.95, 1]), glove ?? look.skin[0], glove ?? look.skin[1]));
  }
  // Schläger
  if (pose.club) {
    const { from, to } = pose.club, d = to.clone().sub(from).normalize();
    parts.push(tint(limb([from.clone().addScaledVector(d, -0.08), from.clone().lerp(to, 0.5), to], [0.0135, 0.01], 6, 8), '#e4ebf2'), tint(limb([from.clone().addScaledVector(d, -0.1), from.clone().addScaledVector(d, 0.03), from.clone().addScaledVector(d, 0.16)], [0.023, 0.018], 6, 8), '#2b3550'));
    const headG = ball(0.082, v3(0, 0, 0), [1.0, 0.62, 0.92], 18), face = ball(0.05, v3(0.052, 0, 0), [0.42, 0.75, 1], 12);
    for (const [g, c1, c2] of [[headG, look.accent, look.accent], [face, '#ffffff', '#ffffff']] as const) parts.push(tint(g.translate(to.x, Math.max(to.y, 0.05), to.z), c1, c2));
  }
  // Kopf
  const neck = at(0, 0.44, 0.005);
  parts.push(tint(limb([at(0, 0.36, 0), at(0, 0.42, 0.003), neck], [0.062, 0.056], 4), look.skin[0]));
  const h = pose.head, rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(h.pitch, h.yaw, h.tilt, 'YXZ'));
  const place = new THREE.Matrix4().makeTranslation(neck.x, neck.y + 0.3, neck.z + 0.015).multiply(rot);
  parts.push(moved(headOf(look, pose.mood).clone(), place));
  return mergeGeometries(parts)!;
}

export const FIGURE_SCALE = 1.5;
export function buildFigure(look: Look, pose: Pose): THREE.Mesh {
  const mesh = new THREE.Mesh(figureGeometry(look, pose), soft({ vertexColors: true, rim: 0.42, roughness: 0.72 }));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.scale.setScalar(FIGURE_SCALE * look.size);
  return mesh;
}
