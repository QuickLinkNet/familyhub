import * as THREE from 'three';
import { paint } from '../world/soft';

export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Radius = (t: number) => number;

/** Weicher Schlauch mit frei wählbarer Dicke: Arme, Beine, Haarsträhnen, Schläger. Enden sind rund. */
export function limb(points: THREE.Vector3[], radius: Radius | [number, number], rings = 12, sides = 10): THREE.BufferGeometry {
  const rad: Radius = typeof radius === 'function' ? radius : (t) => radius[0] + (radius[1] - radius[0]) * t;
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const g = new THREE.TubeGeometry(curve, rings, 1, sides, false);
  const p = g.attributes.position, c = v3(0, 0, 0);
  for (let i = 0; i <= rings; i++) {
    curve.getPointAt(i / rings, c);
    const r = rad(i / rings);
    for (let j = 0; j <= sides; j++) {
      const k = i * (sides + 1) + j;
      p.setXYZ(k, c.x + (p.getX(k) - c.x) * r, c.y + (p.getY(k) - c.y) * r, c.z + (p.getZ(k) - c.z) * r);
    }
  }
  g.computeVertexNormals();
  // Naht des Schlauchs glätten
  const n = g.attributes.normal, a = v3(0, 0, 0), b = v3(0, 0, 0);
  for (let i = 0; i <= rings; i++) {
    const k0 = i * (sides + 1), k1 = k0 + sides;
    a.fromBufferAttribute(n, k0).add(b.fromBufferAttribute(n, k1)).normalize();
    n.setXYZ(k0, a.x, a.y, a.z); n.setXYZ(k1, a.x, a.y, a.z);
  }
  return g;
}
export function ball(r: number, at: THREE.Vector3, scale: [number, number, number] = [1, 1, 1], detail = 16): THREE.BufferGeometry {
  return new THREE.SphereGeometry(r, detail, Math.round(detail * 0.7)).scale(...scale).translate(at.x, at.y, at.z);
}
export function lathe(profile: [number, number][], sides = 26, pleats = 0): THREE.BufferGeometry {
  const curve = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.LatheGeometry(curve.getPoints(16), pleats ? pleats * 4 : sides);
  if (pleats) {
    const p = g.attributes.position;
    let lo = 9, hi = -9;
    for (let i = 0; i < p.count; i++) { lo = Math.min(lo, p.getY(i)); hi = Math.max(hi, p.getY(i)); }
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.cos(a * pleats) * 0.055 * ((hi - p.getY(i)) / (hi - lo));
      p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
    }
    g.computeVertexNormals();
  }
  return g;
}
export const tint = (g: THREE.BufferGeometry, bottom: string, top = bottom): THREE.BufferGeometry => paint(g, bottom, top, 'y', true);
export function moved(g: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry { return g.applyMatrix4(m); }
export function bent(a: THREE.Vector3, b: THREE.Vector3, push: THREE.Vector3): THREE.Vector3[] {
  return [a, a.clone().lerp(b, 0.5).add(push), b];
}
