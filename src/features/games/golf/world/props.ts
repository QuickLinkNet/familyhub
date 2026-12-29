import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CUP } from '../model/course';
import type { Fields } from './fields';
import { tube } from './plants';
import { evenings } from './mood';
import { paint, soft } from './soft';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const solid = () => soft({ vertexColors: true, rim: 0.25, roughness: 0.8 });
const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
function shaded(parts: THREE.BufferGeometry[], mat: THREE.Material = solid()): THREE.Mesh {
  const m = new THREE.Mesh(mergeGeometries(parts)!, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function windmill(): { group: THREE.Group; sails: THREE.Object3D } {
  const group = new THREE.Group(), parts: THREE.BufferGeometry[] = [];
  parts.push(paint(new THREE.CylinderGeometry(3.6, 4.1, 2, 20).translate(0, 0.6, 0), '#b89a80', '#d8c0a4'));
  parts.push(paint(new THREE.CylinderGeometry(2.15, 3.3, 9, 20).translate(0, 6, 0), '#efe2cc', '#fffaf0'));
  parts.push(paint(new THREE.SphereGeometry(2.45, 20, 12, 0, 6.3, 0, 1.6).scale(1, 1.05, 1).translate(0, 10.4, 0), '#c7372f', '#f2604c'));
  parts.push(paint(new THREE.CylinderGeometry(2.62, 2.62, 0.35, 20).translate(0, 10.4, 0), '#fff3dd'));
  parts.push(paint(box(1.5, 2.5, 0.4, 0, 2.6, 3.0), '#7b4a2e', '#9a6440'));
  for (const [y, z] of [[5.6, 2.72], [8.3, 2.32]]) parts.push(paint(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 14).rotateX(Math.PI / 2).translate(0, y, z), '#5bb7dd'), paint(new THREE.TorusGeometry(0.66, 0.12, 6, 16).translate(0, y, z + 0.1), '#fff3dd'));
  parts.push(paint(new THREE.CylinderGeometry(0.28, 0.28, 1.6, 8).rotateX(Math.PI / 2).translate(0, 10.6, 2.7), '#7b4a2e'));
  group.add(shaded(parts));
  const arm: THREE.BufferGeometry[] = [paint(new THREE.SphereGeometry(0.55, 12, 9), '#f7b032')];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const wing = [box(0.22, 6.6, 0.16, 0, 3.4, 0), ...[0, 1, 2, 3, 4, 5].map((k) => box(1.5, 0.12, 0.1, 0.72, 1.6 + k * 0.95, 0)), box(0.12, 5.2, 0.1, 1.46, 4, 0)];
    for (const g of wing) arm.push(paint(g.rotateZ(a), '#8a5a3a'));
    arm.push(paint(box(1.3, 4.9, 0.04, 0.76, 4, 0.02).rotateZ(a), '#fff6e2'));
  }
  const sails = shaded(arm);
  sails.position.set(0, 10.6, 3.6);
  group.add(sails);
  return { group, sails };
}

export function lighthouse(): THREE.Mesh {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const r0 = 2.6 - i * 0.24, r1 = 2.6 - (i + 1) * 0.24;
    parts.push(paint(new THREE.CylinderGeometry(r1, r0, 2.7, 22).translate(0, 1.35 + i * 2.7, 0), i % 2 ? '#e8493f' : '#fff7ea', i % 2 ? '#f4685a' : '#ffffff'));
  }
  parts.push(paint(new THREE.CylinderGeometry(1.9, 1.9, 0.35, 22).translate(0, 16.4, 0), '#33506b'));
  parts.push(paint(new THREE.CylinderGeometry(0.95, 0.95, 1.7, 16).translate(0, 17.4, 0), '#fff0a8'));
  parts.push(paint(new THREE.ConeGeometry(1.5, 1.4, 20).translate(0, 18.9, 0), '#c7372f', '#f4685a'));
  return shaded(parts);
}

export function balloon(a: string, b: string, glow: { value: number }): THREE.Mesh {
  const profile = [[0.02, -4.4], [0.75, -4.3], [1.5, -3.2], [2.7, -1.4], [3.4, 0.6], [3.35, 2], [2.6, 3.4], [1.4, 4.2], [0.02, 4.45]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(26), 32).toNonIndexed();
  const p = g.attributes.position, c = new Float32Array(p.count * 3), ca = new THREE.Color(a), cb = new THREE.Color(b);
  for (let t = 0; t < p.count; t += 3) {
    let mx = 0, mz = 0;
    for (let k = 0; k < 3; k++) { mx += p.getX(t + k); mz += p.getZ(t + k); }
    const s = Math.floor(((Math.atan2(mz, mx) + Math.PI) / (Math.PI * 2)) * 16) % 2;
    for (let k = 0; k < 3; k++) (s ? ca : cb).toArray(c, (t + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.deleteAttribute('uv');
  const parts = [g, paint(new THREE.CylinderGeometry(0.72, 0.58, 0.95, 12).translate(0, -6.4, 0), '#8a5a3a', '#b87e4f'), paint(new THREE.TorusGeometry(0.72, 0.09, 6, 14).rotateX(Math.PI / 2).translate(0, -5.9, 0), '#fff3dd')];
  for (let i = 0; i < 4; i++) { const t = i * 1.57 + 0.78; parts.push(paint(tube([V(Math.cos(t) * 0.62, -5.9, Math.sin(t) * 0.62), V(Math.cos(t) * 0.7, -5.1, Math.sin(t) * 0.7), V(Math.cos(t) * 0.75, -4.3, Math.sin(t) * 0.75)], 0.03, 0.03, 3, 4), '#7b4a2e')); }
  return shaded(parts, soft({ vertexColors: true, rim: 0.25, glow }));
}

export function boat(sail: string): THREE.Mesh {
  const hull = new THREE.SphereGeometry(1, 18, 10, 0, 6.3, Math.PI / 2, Math.PI / 2).scale(2.9, 1.1, 1.05).translate(0, 0.6, 0);
  const tri = (x0: number, x1: number, h: number) => { const s = new THREE.Shape(); s.moveTo(x0, 1.1); s.quadraticCurveTo((x0 + x1) / 2, 0.95, x1, 1.1); s.quadraticCurveTo(x0 + (x1 - x0) * 0.62, h * 0.6, x0, h); return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }); };
  return shaded([paint(hull, '#2f6f9f', '#ffffff'), paint(new THREE.CylinderGeometry(1, 1, 0.1, 20).scale(2.9, 1, 1.05).translate(0, 0.6, 0), '#c99763'),
    paint(new THREE.CylinderGeometry(0.07, 0.09, 6.4, 7).translate(0.1, 3.6, 0), '#7b4a2e'), paint(tri(0.25, 2.5, 6.5), sail, '#ffffff'), paint(tri(-0.05, -2.1, 5.6), '#fff6e2')]);
}

export function house(wall: string, roof: string): THREE.Mesh {
  const r = new THREE.CylinderGeometry(0.01, 2.9, 2, 4, 1).rotateY(Math.PI / 4).scale(1.02, 1, 0.92).translate(0, 4, 0);
  const parts = [paint(box(3.6, 3, 3.2, 0, 1.5, 0), wall), paint(r.toNonIndexed(), roof), paint(box(0.8, 1.5, 0.1, 0, 0.8, 1.62), '#7b4a2e'), paint(box(0.45, 1.3, 0.45, 1, 4.2, -0.3), '#d8c0a4')];
  for (const x of [-1.15, 1.15]) parts.push(paint(box(0.95, 0.14, 0.2, x, 1.36, 1.66), '#fff'));
  const home = shaded(parts), windows = new THREE.Mesh(mergeGeometries([-1.15, 1.15].map((x) => paint(box(0.7, 0.75, 0.1, x, 1.8, 1.62), '#ffcf6e', '#ffe9a6')))!, soft({ vertexColors: true, glow: evenings }));
  home.add(windows);
  return home;
}

export function flag(): { group: THREE.Group; wave: (t: number) => void } {
  const group = new THREE.Group();
  group.add(shaded([paint(new THREE.CylinderGeometry(0.07, 0.09, 7, 8).translate(0, 3.5, 0), '#ffffff'), paint(new THREE.SphereGeometry(0.2, 12, 9).translate(0, 7.05, 0), '#ffd23e')]));
  const g = new THREE.PlaneGeometry(3, 1.75, 14, 4).translate(1.5, 0, 0), base = g.attributes.position.clone();
  const cloth = new THREE.Mesh(g, soft({ color: '#ff3d5a', side: THREE.DoubleSide, rim: 0.1 }));
  cloth.position.y = 5.95; cloth.rotation.y = -0.35; cloth.castShadow = true;
  group.add(cloth);
  const wave = (t: number) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base.getX(i), k = x / 3;
      p.setXYZ(i, x, base.getY(i) * (1 - k * 0.45) - k * k * 0.12, Math.sin(x * 2.1 - t * 6) * 0.26 * k);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  wave(0.4);
  return { group, wave };
}

/** Das Loch behält immer seine echte Größe, auch wenn die Fahne aus der Ferne größer gezeichnet wird. */
export function cup(f: Fields): THREE.Group {
  const group = new THREE.Group(), flat = (g: THREE.BufferGeometry, color: string, y: number) => { const m = new THREE.Mesh(g.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color })); m.position.y = y; group.add(m); };
  flat(new THREE.CircleGeometry(CUP.radius * 0.86, 32), '#16301a', 0.045);
  flat(new THREE.RingGeometry(CUP.radius * 0.82, CUP.radius, 32), '#ffffff', 0.05);
  const { pin } = f.hole, n = f.slope(pin.x, pin.z);
  group.position.set(pin.x, f.height(pin.x, pin.z), pin.z);
  group.quaternion.setFromUnitVectors(V(0, 1, 0), V(-n.x, 1, -n.z).normalize());
  return group;
}

export interface Props { group: THREE.Group; pin: THREE.Object3D; tower: THREE.Vector3; glows: { x: number; y: number; z: number; size: number }[]; tick: (t: number) => void }
export function buildProps(f: Fields): Props {
  const group = new THREE.Group();
  const put = (o: THREE.Object3D, x: number, z: number, y: number | null, scale: number, turn = 0) => {
    o.position.set(x, y ?? f.height(x, z) - 0.4, z); o.scale.setScalar(scale); o.rotation.y = turn; group.add(o); return o;
  };
  const { pin: hole, decor } = f.hole, glows: Props['glows'] = [], mill = decor.mill && windmill();
  if (mill) put(mill.group, decor.mill!.x, decor.mill!.z, null, decor.mill!.scale, decor.mill!.turn);
  const tower = put(lighthouse(), decor.tower.x, decor.tower.z, null, decor.tower.scale).position.clone().add(V(0, 17.4 * decor.tower.scale, 0));
  for (const { x, z, wall, roof, turn } of decor.houses) { put(house(wall, roof), x, z, null, 1.9, turn); glows.push({ x: x + Math.sin(turn) * 4, y: f.height(x, z) + 3, z: z + Math.cos(turn) * 4, size: 5.5 }); }
  const fire = decor.balloons.map(() => ({ value: 0 }));
  const balloons = decor.balloons.map(({ x, y, z, scale, tones }, i) => put(balloon(...tones, fire[i]), x, z, y, scale));
  balloons.forEach((b) => { (b as THREE.Mesh).castShadow = false; });
  const boats = decor.boats.map(({ x, z, scale, turn, sail }) => put(boat(sail), x, z, 0, scale, turn));
  for (const b of boats) glows.push({ x: b.position.x, y: b.scale.x * 3, z: b.position.z, size: 3 });
  const pin = flag();
  put(pin.group, hole.x, hole.z, f.height(hole.x, hole.z), 1.5);
  group.add(cup(f));
  return {
    group,
    pin: pin.group, tower, glows,
    tick: (t) => {
      if (mill) mill.sails.rotation.z = -t * 0.5 + 0.35;
      balloons.forEach((b, i) => (b.position.y += Math.sin(t * 0.6 + i * 2) * 0.004));
      // Abends faucht der Brenner und lässt den Ballon von innen leuchten
      fire.forEach((u, i) => { u.value = evenings.value ** 2 * (0.5 + 0.55 * Math.max(0, Math.sin(t * 0.7 + i * 2.1)) ** 3 + 0.03 * Math.sin(t * 19 + i)); });
      boats.forEach((b, i) => { b.rotation.z = Math.sin(t * 1.1 + i) * 0.04; b.position.y = Math.sin(t * 1.3 + i * 2) * 0.1; });
      pin.wave(t);
    },
  };
}
