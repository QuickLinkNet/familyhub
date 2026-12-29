import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { PetId } from './looks';
import { ball, limb, moved, tint, v3 } from './parts';

/** Haltung eines Tierchens. Es schaut nach +z, steht auf 0 und ist gut eine Einheit groß. */
export interface PetPose {
  /** Arme und Flügel: −1 hängen, 1 sind hoch oben */
  arms: number;
  /** Augen: 1 offen, 0 fröhlich zugekniffen */
  eyes: number;
  /** Mund: 1 weit offen, 0 ein kleines Lächeln, −1 traurig */
  mouth: number;
  /** Kopf nach vorn geneigt */
  nod: number;
  /** Ohren und Schwanz: 0 hängen, 1 stehen */
  perk: number;
  /** Schritt: −1 links vorn, 1 rechts vorn */
  step: number;
}
type Geo = THREE.BufferGeometry;
type Pair = [string, string];
interface Coat { body: Pair; belly: string; face: Pair; hand: string; foot: string; bag: string }

const INK = '#2a2038', R = 0.31;
/** Ein Punkt auf dem Kopf, Drehung und Höhe in Grad. */
const on = (yaw: number, pitch: number, out = 1) => { const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180; return v3(Math.sin(a) * Math.cos(b) * R * out, Math.sin(b) * R * out, Math.cos(a) * Math.cos(b) * R * out); };
const stick = (g: Geo, yaw: number, pitch: number, out = 1): Geo => g.applyMatrix4(new THREE.Matrix4().compose(on(yaw, pitch, out), new THREE.Quaternion().setFromEuler(new THREE.Euler((-pitch * Math.PI) / 180, (yaw * Math.PI) / 180, 0, 'YXZ')), v3(1, 1, 1)));
/** Flache Scheibe, deren Mitte sich nach oben oder unten wölbt: so wird aus einem Auge ein Lachbogen. */
function curved(w: number, h: number, d: number, bow: number): Geo {
  const g = new THREE.SphereGeometry(1, 18, 12).scale(w, h, d), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + bow * (1 - (p.getX(i) / w) ** 2));
  g.computeVertexNormals();
  return g;
}
function eyes({ eyes: open }: PetPose, yaw: number, pitch: number, size = 1): Geo[] {
  return [-1, 1].flatMap((s) => [
    tint(stick(curved(0.05 * size, (0.013 + 0.06 * open) * size, 0.018, (1 - open) * 0.035), s * yaw, pitch, 1), INK),
    tint(stick(curved(0.019 * size, 0.001 + 0.023 * open * size, 0.008, 0), s * yaw - 3, pitch + 5 * open, 1.05), '#ffffff'),
    tint(stick(curved(0.045, 0.028, 0.01, 0), s * (yaw + 17), pitch - 15, 0.985), '#ff9d9d'),
  ]);
}
/** Der Mund als Bogen, bei Freude öffnet er sich. */
const mouth = ({ mouth: m }: PetPose, at: THREE.Vector3, w = 0.055): Geo => tint(curved(w, 0.009 + Math.max(0, m) * 0.045, 0.02, m < 0 ? 0.03 : -0.018).translate(at.x, at.y - Math.max(0, m) * 0.02, at.z), '#8f2338');

/** Kleine Golftasche auf dem Rücken: daran erkennt man den Caddie. */
function bag(color: string): Geo[] {
  const m = new THREE.Matrix4().compose(v3(0.05, 0.42, -0.36), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.18, 0, -0.32)), v3(1, 1, 1)), out: Geo[] = [
    tint(new THREE.CylinderGeometry(0.115, 0.095, 0.46, 18), color), tint(new THREE.TorusGeometry(0.113, 0.02, 8, 20).rotateX(Math.PI / 2).translate(0, 0.23, 0), '#ffffff'), tint(new THREE.TorusGeometry(0.1, 0.014, 8, 20).rotateX(Math.PI / 2).translate(0, -0.12, 0), '#ffffff'),
  ];
  for (const [x, z, h, c] of [[-0.04, 0.02, 0.5, '#ffd23e'], [0.05, -0.02, 0.44, '#ff5d6c']] as const) out.push(tint(limb([v3(x, 0.1, z), v3(x * 1.3, h, z)], [0.012, 0.01], 3, 6), '#e4ebf2'), tint(ball(0.052, v3(x * 1.3 + 0.012, h + 0.01, z), [1.15, 0.72, 0.9], 10), c));
  return out.map((g) => moved(g, m));
}

/** Körper, Bauch, Arme und Füße: bei allen vieren gleich gebaut. */
function trunk(c: Coat, { arms, step }: PetPose, wing = false): Geo[] {
  const out = [tint(ball(0.29, v3(0, 0.34, 0), [1, 1.08, 0.94], 26), ...c.body), tint(ball(0.215, v3(0, 0.33, 0.125), [0.98, 1.1, 0.84], 24), c.belly)];
  for (const s of [-1, 1]) {
    const lift = Math.max(0, step * s) * 0.09, foot = v3(s * 0.135, 0.055 + lift, 0.05 + step * s * 0.13);
    out.push(tint(ball(0.098, foot, [1, 0.6, 1.4], 14), c.foot));
    const up = (arms + 1) / 2, hand = v3(s * (0.33 + 0.15 * up + 0.07 * Math.sin(up * Math.PI)), 0.2 + up * 0.8, 0.1 - up * 0.04), shoulder = v3(s * 0.22, 0.47, 0.02);
    const arm = limb([shoulder, shoulder.clone().lerp(hand, 0.5).add(v3(s * 0.05, 0, 0)), hand], wing ? (t) => 0.035 + 0.055 * Math.sin(Math.PI * (0.2 + t * 0.72)) : [0.068, 0.056], 8, 10);
    out.push(tint(arm, ...c.body), tint(ball(wing ? 0.047 : 0.064, hand, [1, 1, 1], 12), c.hand));
  }
  return [...out, ...bag(c.bag)];
}
/** Kopf mit allem, was daran sitzt, auf den Körper setzen. */
const headed = (parts: Geo[], { nod }: PetPose, y = 0.84, z = 0.03): Geo[] => { const m = new THREE.Matrix4().compose(v3(0, y - Math.max(0, nod) * 0.07, z + Math.max(0, nod) * 0.06), new THREE.Quaternion().setFromEuler(new THREE.Euler(nod * 0.5, 0, 0)), v3(1, 1, 1)); return parts.map((g) => moved(g, m)); };
const skull = (c: Pair, scale: [number, number, number] = [1.06, 0.98, 1]) => tint(ball(R, v3(0, 0, 0), scale, 28), ...c);

/** Stacheln gleichmäßig über Rücken und Hinterkopf verteilt. */
function spikes(at: THREE.Vector3, r: number, count: number, keep: (n: THREE.Vector3) => boolean, long: number): Geo[] {
  const out: Geo[] = [], up = v3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996, s = Math.sqrt(1 - y * y), n = v3(Math.cos(a) * s, y, Math.sin(a) * s);
    if (!keep(n)) continue;
    const g = new THREE.ConeGeometry(0.055, long * (0.85 + (i % 3) * 0.12), 6).translate(0, long * 0.4, 0);
    out.push(tint(g, '#6b3f26', '#e0a868').applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, n)).translate(at.x + n.x * r, at.y + n.y * r, at.z + n.z * r));
  }
  return out;
}

const PETS: Record<PetId, (p: PetPose) => Geo[]> = {
  igel: (p) => {
    const c: Coat = { body: ['#a86c3f', '#c98b56'], belly: '#ffe9cb', face: ['#ffd9b0', '#ffecd2'], hand: '#ffd9b0', foot: '#8a5433', bag: '#2f7fd1' };
    return [...trunk(c, p), ...spikes(v3(0, 0.36, -0.02), 0.26, 90, (n) => n.z < -0.15 && n.y > -0.7 && Math.hypot(n.x, n.y) > 0.5, 0.15), ...headed([
      skull(c.face), ...eyes(p, 24, 6), tint(ball(0.12, v3(0, -0.06, 0.27), [1, 0.82, 1], 16), ...c.face), tint(ball(0.048, v3(0, -0.02, 0.39), [1.1, 0.9, 0.9], 12), INK), mouth(p, v3(0, -0.12, 0.35), 0.045),
      ...spikes(v3(0, 0.02, -0.03), 0.27, 150, (n) => n.z < 0.36 - Math.max(0, -n.y) * 1.2 && n.y > -0.62 && (n.z < 0.12 || n.y > 0.45), 0.17),
      ...[-1, 1].map((s) => tint(ball(0.07, v3(s * 0.25, 0.2 + p.perk * 0.03, 0.14), [1, 1, 0.5], 12), '#c98b56', '#ffcfae')),
    ], p)];
  },
  fuchs: (p) => {
    const c: Coat = { body: ['#e2621c', '#ff9240'], belly: '#fff3e2', face: ['#f07a2c', '#ffa255'], hand: '#5b2f22', foot: '#5b2f22', bag: '#2fae76' }, w = 0.2 + p.perk * 0.32;
    const tail = limb([v3(0.02, 0.2, -0.24), v3(-0.24, 0.16 + w * 0.2, -0.46), v3(-0.42, 0.2 + w * 0.7, -0.5), v3(-0.4, 0.3 + w * 1.25, -0.42)], (t) => 0.035 + 0.13 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.86)), 16, 12);
    return [...trunk(c, p), tint(tail, ...c.body), tint(ball(0.095, v3(-0.4, 0.3 + w * 1.25, -0.42), [0.9, 1.15, 0.9], 14), '#fff3e2'), ...headed([
      skull(c.face), ...[-1, 1].map((s) => tint(ball(0.17, v3(s * 0.12, -0.09, 0.17), [1, 0.82, 0.9], 16), '#fff3e2')), ...eyes(p, 25, 8), tint(ball(0.1, v3(0, -0.07, 0.31), [0.9, 0.72, 1.1], 16), '#fff3e2'), tint(ball(0.045, v3(0, -0.02, 0.41), [1.15, 0.85, 0.9], 12), INK), mouth(p, v3(0, -0.13, 0.385), 0.042),
      ...[-1, 1].flatMap((s) => { const m = new THREE.Matrix4().compose(v3(s * 0.19, 0.22, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler((1 - p.perk) * -0.5, 0, s * (-0.24 - (1 - p.perk) * 0.75))), v3(1, 1, 0.62)); return [tint(new THREE.ConeGeometry(0.115, 0.3, 16).translate(0, 0.12, 0), '#ffa255', '#5b2f22'), tint(new THREE.ConeGeometry(0.07, 0.19, 12).translate(0, 0.09, 0.07), '#ffd9c2')].map((g) => moved(g, m)); }),
    ], p)];
  },
  pinguin: (p) => {
    const c: Coat = { body: ['#2c3f68', '#3f5a92'], belly: '#ffffff', face: ['#2c3f68', '#46639e'], hand: '#2c3f68', foot: '#ffab2e', bag: '#ff5d6c' }, knot = v3(0.17, 0.56, 0.22);
    return [...trunk(c, p, true), tint(new THREE.TorusGeometry(0.215, 0.062, 10, 26).rotateX(Math.PI / 2 + 0.08).translate(0, 0.585, 0.02), '#ff4d5f'), tint(limb([knot, knot.clone().add(v3(0.04, -0.12, 0.07)), knot.clone().add(v3(0.03, -0.25, 0.05))], [0.055, 0.062], 6, 8), '#ff4d5f', '#ff8a94'), ...headed([
      skull(c.face), ...[-1, 1].map((s) => tint(ball(0.19, v3(s * 0.105, -0.035, 0.145), [0.92, 1.08, 0.84], 18), '#ffffff')), ...eyes(p, 22, 6),
      tint(new THREE.ConeGeometry(0.075, 0.15, 16).rotateX(Math.PI / 2).scale(1.25, 0.72, 1).translate(0, -0.055, 0.37), '#ffab2e'), mouth(p, v3(0, -0.115, 0.32), 0.05),
      tint(limb([v3(0, 0.27, 0), v3(0.02, 0.36 + p.perk * 0.03, -0.02), v3(0.08, 0.38 + p.perk * 0.05, -0.06)], [0.03, 0.012], 6, 8), '#46639e'),
    ], p)];
  },
  drache: (p) => {
    const c: Coat = { body: ['#1f9a86', '#45cba4'], belly: '#fff0b3', face: ['#2bb092', '#5edcb1'], hand: '#1f9a86', foot: '#1f9a86', bag: '#9a6bea' }, back: [number, number, number][] = [[0, 0.66, -0.2], [0, 0.5, -0.32], [0, 0.2, -0.36]];
    const wing = (s: number) => { const up = 0.25 + (p.arms + 1) * 0.36 + p.step * 0.42, m = new THREE.Matrix4().compose(v3(s * 0.13, 0.5, -0.24), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * 0.5, s * up)), v3(1, 1, 1)); return [ball(0.17, v3(s * 0.2, 0.03, 0), [1.35, 0.72, 0.16], 16), ball(0.11, v3(s * 0.34, -0.05, 0), [1.1, 0.8, 0.2], 14)].map((g) => moved(tint(g, '#ff9d3c', '#ffd45e'), m)); };
    return [...trunk(c, p), ...wing(-1), ...wing(1), ...back.map(([x, y, z], i) => tint(new THREE.ConeGeometry(0.06, 0.15, 8).rotateX(-1 - i * 0.35).translate(x, y, z), '#ff9d3c', '#ffd45e')),
      tint(limb([v3(0, 0.18, -0.2), v3(0.16, 0.1, -0.48), v3(0.36, 0.14 + p.perk * 0.14, -0.52), v3(0.46, 0.22 + p.perk * 0.3, -0.42)], [0.12, 0.03], 12, 10), ...c.body), tint(new THREE.ConeGeometry(0.085, 0.16, 4).translate(0.47, 0.3 + p.perk * 0.3, -0.41), '#ff9d3c', '#ffd45e'), ...headed([
        skull(c.face), ...eyes(p, 27, 14), tint(ball(0.17, v3(0, -0.1, 0.22), [1.12, 0.74, 0.92], 20), ...c.face), ...[-1, 1].map((s) => tint(ball(0.017, v3(s * 0.055, -0.045, 0.365), [1, 1, 0.7], 8), '#14695a')), mouth(p, v3(0, -0.13, 0.372), 0.07),
        ...[-1, 1].flatMap((s) => [tint(new THREE.ConeGeometry(0.05, 0.19, 10).rotateZ(s * -0.35).rotateX(-0.3).translate(s * 0.15, 0.34, -0.03), '#fff0b3', '#ffffff'), tint(ball(0.1, v3(s * 0.31, 0.08 + p.perk * 0.07, -0.03), [0.95, 0.45, 0.35], 12), '#ff9d3c', '#ffd45e')]),
      ], p)];
  },
  krabbe: (p) => {
    const red: Pair = ['#e03a34', '#ff7a5c'], out = [tint(ball(0.36, v3(0, 0.38, 0), [1.22, 0.78, 0.92], 28), ...red), tint(ball(0.27, v3(0, 0.3, 0.11), [1.2, 0.68, 0.92], 24), '#ffd9b8'), ...bag('#1f8fe0')];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) { const z = 0.16 - i * 0.17, swing = (i % 2 ? -1 : 1) * p.step * s, foot = v3(s * (0.55 + (i === 1 ? 0.06 : 0)), Math.max(0.02, swing * 0.08), z * 1.5 + swing * 0.08); out.push(tint(limb([v3(s * 0.3, 0.3, z), v3(s * 0.52, 0.32, z * 1.3), foot], [0.05, 0.026], 8, 8), '#e03a34', '#ff7a5c')); }
      const up = (p.arms + 1) / 2, claw = v3(s * (0.54 + 0.06 * up), 0.3 + up * 0.6, 0.24 - up * 0.1);
      out.push(tint(limb([v3(s * 0.33, 0.42, 0.12), v3(s * 0.52, 0.36 + up * 0.18, 0.18), claw], [0.055, 0.06], 8, 10), ...red));
      const m = new THREE.Matrix4().compose(claw, new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, s * (0.35 - up * 0.45))), v3(1, 1, 1));
      for (const side of [-1, 1]) out.push(moved(tint(ball(0.115, v3(side * 0.062, 0.115, 0), [0.62, 1.32, 0.74], 16).applyMatrix4(new THREE.Matrix4().makeRotationZ(side * -0.24)), ...red), m));
      const stalk = v3(s * 0.15, 0.82 - Math.max(0, p.nod) * 0.1 + p.perk * 0.04, 0.15 + Math.max(0, p.nod) * 0.08);
      out.push(tint(limb([v3(s * 0.12, 0.58, 0.1), stalk], [0.045, 0.04], 4, 8), ...red), tint(ball(0.115, stalk, [1, 1, 0.9], 18), '#ffffff'));
      out.push(tint(curved(0.05, 0.012 + 0.052 * p.eyes, 0.02, (1 - p.eyes) * 0.03).translate(stalk.x, stalk.y, stalk.z + 0.097), INK), tint(curved(0.017, 0.001 + 0.02 * p.eyes, 0.008, 0).translate(stalk.x - 0.014, stalk.y + 0.022, stalk.z + 0.118), '#ffffff'));
      out.push(tint(curved(0.045, 0.03, 0.012, 0).applyMatrix4(new THREE.Matrix4().makeRotationY(s * 0.6)).translate(s * 0.25, 0.42, 0.3), '#ffb3a0'));
    }
    return [...out, mouth(p, v3(0, 0.4, 0.355), 0.075)];
  },
};
export const petGeometry = (pet: PetId, pose: PetPose): THREE.BufferGeometry => mergeGeometries(PETS[pet](pose))!;
