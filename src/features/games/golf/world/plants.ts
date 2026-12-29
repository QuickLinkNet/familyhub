import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../model/noise';
import { paint } from './soft';

type Rand = () => number;
interface Leaves { dark: string; mid: string; light: string }

/** Blattkugel: kleine Blätter mit Kugel-Normalen wirken flauschig und bleiben billig (keine Transparenz). */
function leafBall(r: Rand, at: THREE.Vector3, radius: number, count: number, size: number, tone: Leaves, squash = 0.86): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], colr: number[] = [];
  const d = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color(), q = new THREE.Vector3();
  const dark = new THREE.Color(tone.dark), mid = new THREE.Color(tone.mid), light = new THREE.Color(tone.light);
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 1.86, a = i * 2.39996 + r() * 0.5, k = Math.sqrt(Math.max(0, 1 - y * y));
    d.set(Math.cos(a) * k, y, Math.sin(a) * k);
    q.copy(d).multiplyScalar(radius * (0.86 + r() * 0.22)); q.y *= squash; q.add(at);
    u.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(d).normalize();
    v.copy(d).cross(u).addScaledVector(d, (r() - 0.35) * 0.9).normalize();
    const s = size * (0.7 + r() * 0.6);
    const lift = (d.y + 1) / 2 + (r() - 0.5) * 0.3;
    if (lift < 0.5) c.lerpColors(dark, mid, Math.max(0, lift * 2)); else c.lerpColors(mid, light, Math.min(1, lift * 2 - 1));
    const A = [q.x - u.x * s, q.y - u.y * s, q.z - u.z * s], B = [q.x + v.x * s * 0.62, q.y + v.y * s * 0.62, q.z + v.z * s * 0.62];
    const D = [q.x + u.x * s, q.y + u.y * s, q.z + u.z * s], E = [q.x - v.x * s * 0.62, q.y - v.y * s * 0.62, q.z - v.z * s * 0.62];
    pos.push(...A, ...B, ...D, ...A, ...D, ...E);
    for (let n = 0; n < 6; n++) { nor.push(d.x, d.y * 0.9 + 0.25, d.z); colr.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  g.normalizeNormals();
  return g;
}
function core(at: THREE.Vector3, radius: number, tone: Leaves, detail = 2, squash = 0.86): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(radius * 0.88, detail);
  g.scale(1, squash, 1).translate(at.x, at.y, at.z);
  return paint(g, tone.dark, tone.mid);
}
export function tube(points: THREE.Vector3[], r0: number, r1: number, rings = 10, sides = 7): THREE.BufferGeometry {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), rings, 1, sides, false);
  const p = g.attributes.position, curve = new THREE.CatmullRomCurve3(points), c = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    curve.getPointAt(i / rings, c);
    const rad = r0 + (r1 - r0) * (i / rings);
    for (let j = 0; j <= sides; j++) {
      const k = i * (sides + 1) + j;
      p.setXYZ(k, c.x + (p.getX(k) - c.x) * rad, c.y + (p.getY(k) - c.y) * rad, c.z + (p.getZ(k) - c.z) * rad);
    }
  }
  return g;
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const LEAVES = {
  green: { dark: '#2c7a3a', mid: '#4fae3f', light: '#a8dc4e' },
  teal: { dark: '#1f6b4c', mid: '#3a9c5a', light: '#86d06a' },
  pink: { dark: '#d9568c', mid: '#f98bb4', light: '#ffd3df' },
  gold: { dark: '#cf7a1f', mid: '#f7b032', light: '#ffe07a' },
} satisfies Record<string, Leaves>;

export function roundTree(seed: number, tone: Leaves, detail = 1): THREE.BufferGeometry {
  const r = rng(seed);
  const parts = [paint(tube([V(0, -0.5, 0), V(0.1, 1.3, 0), V(-0.05, 2.6, 0.05), V(0.1, 3.9, 0)], 0.42, 0.2, detail < 0.6 ? 4 : 10, detail < 0.6 ? 5 : 7), '#6d4a33', '#96694a')];
  const balls: [number, number, number, number][] = [[0, 4.9, 0, 2.05], [1.35, 4.15, 0.45, 1.35], [-1.3, 4.3, -0.35, 1.45], [0.15, 4.1, 1.35, 1.25], [-0.25, 4.05, -1.3, 1.3], [0.45, 6.2, -0.15, 1.35]];
  for (const [x, y, z, rad] of balls) {
    const at = V(x + (r() - 0.5) * 0.5, y + (r() - 0.5) * 0.4, z + (r() - 0.5) * 0.5);
    parts.push(core(at, detail ? rad : rad * 1.12, tone, detail < 0.6 ? 1 : 2));
    if (detail) parts.push(leafBall(r, at, rad, Math.round(rad * rad * 62 * detail), 0.3 / Math.sqrt(detail), tone));
  }
  return mergeGeometries(parts)!;
}
export function bush(seed: number, tone: Leaves, blossom?: string): THREE.BufferGeometry {
  const r = rng(seed), parts: THREE.BufferGeometry[] = [];
  for (const [x, y, z, rad] of [[0, 0.5, 0, 0.8], [0.7, 0.35, 0.15, 0.55], [-0.65, 0.35, 0.2, 0.6]]) {
    const at = V(x, y, z);
    parts.push(core(at, rad, tone, 1), leafBall(r, at, rad, Math.round(rad * rad * 150), 0.15, tone));
    if (blossom) for (let i = 0; i < 9; i++) {
      const a = r() * 6.28, e = r() * 1.2 + 0.1;
      const g = new THREE.IcosahedronGeometry(0.085, 1);
      g.translate(at.x + Math.cos(a) * Math.cos(e) * rad * 1.02, at.y + Math.sin(e) * rad * 0.95, at.z + Math.sin(a) * Math.cos(e) * rad * 1.02);
      parts.push(paint(g, blossom, '#ffffff'));
    }
  }
  return mergeGeometries(parts)!;
}

export function palm(seed: number, light = false): THREE.BufferGeometry {
  const r = rng(seed), lean = 1.1 + r() * 0.9, top = V(lean, 7.2, 0);
  const parts = [paint(tube([V(0, -0.6, 0), V(0.12, 1.6, 0), V(lean * 0.45, 4.4, 0), top], 0.36, 0.17, 14, 8), '#8a6242', '#c39a6b')];
  if (!light) for (let i = 1; i < 10; i++) {
    const t = i / 10, g = new THREE.TorusGeometry(0.36 - t * 0.17, 0.045, 5, 9).rotateX(Math.PI / 2);
    parts.push(paint(g.translate(lean * t * t * 0.95 + 0.03, -0.3 + t * 7.3, 0), '#7a5538'));
  }
  for (let i = 0; i < 3; i++) parts.push(paint(new THREE.IcosahedronGeometry(0.2, 2).translate(top.x + Math.cos(i * 2.1) * 0.24, 6.98, Math.sin(i * 2.1) * 0.24), '#6b4326', '#9a6a3c'));
  const pos: number[] = [], nor: number[] = [], colr: number[] = [], c = new THREE.Color(), a0 = new THREE.Color('#2f8f3e'), a1 = new THREE.Color('#b4e04f');
  const fronds = light ? 11 : 13;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * Math.PI * 2 + r() * 0.3, up = i % 2 ? 0.62 : 0.2, len = 3.3 + r() * 0.8;
    const at = (t: number) => V(top.x + Math.cos(a) * len * t * (1 - t * 0.16), top.y + 0.1 + up * len * t * 0.95 - len * t * t * (0.62 + up * 0.5), Math.sin(a) * len * t * (1 - t * 0.16));
    const side = V(-Math.sin(a), 0, Math.cos(a)), steps = light ? 9 : 13;
    for (let s = 0; s < steps; s++) {
      const t0 = s / steps, t1 = (s + (light ? 1.4 : 1.15)) / steps, p0 = at(t0), p1 = at(Math.min(1, t1));
      const w = 0.98 * Math.sin(Math.PI * Math.min(1, t0 * 0.86 + 0.14)) + 0.06;
      const tip = at(Math.min(1, t0 + 0.24));
      for (const k of [-1, 1]) {
        const o = tip.clone().addScaledVector(side, k * w); o.y -= w * 0.36;
        c.lerpColors(a0, a1, t0 * 0.75 + r() * 0.2);
        pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, o.x, o.y, o.z);
        for (let n = 0; n < 3; n++) { nor.push(side.x * k * 0.35, 0.92, side.z * k * 0.35); colr.push(c.r, c.g, c.b); }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  parts.push(g);
  return mergeGeometries(parts)!;
}

export function rock(seed: number): THREE.BufferGeometry {
  const r = rng(seed), g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position;
  const cuts = Array.from({ length: 9 }, () => V(r() - 0.5, r() - 0.3, r() - 0.5).normalize());
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    for (const c of cuts) { const d = v.dot(c) - 0.74; if (d > 0) v.addScaledVector(c, -d); }
    p.setXYZ(i, v.x, v.y * 0.8, v.z);
  }
  g.computeVertexNormals();
  return paint(g, '#8b7b70', '#d3c6b4');
}

export function flower(petal: string, heart: string): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [paint(new THREE.CylinderGeometry(0.012, 0.016, 0.34, 4).translate(0, 0.17, 0), '#3f8f3a')];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.SphereGeometry(0.062, 6, 5).scale(1, 0.28, 0.62).translate(0.07, 0, 0).rotateZ(0.3).rotateY((i / 6) * Math.PI * 2).translate(0, 0.35, 0);
    parts.push(paint(g, petal));
  }
  parts.push(paint(new THREE.SphereGeometry(0.042, 7, 6).translate(0, 0.365, 0), heart));
  return mergeGeometries(parts)!;
}
