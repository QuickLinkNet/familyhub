import * as THREE from 'three';
import { ball, limb, tint, v3 } from './parts';
import type { Look, Mood } from './looks';

export const R = 0.36;
const SY = 0.95;

/** Punkt auf dem Kopf: Drehung nach links/rechts und Höhe in Grad. */
function on(yaw: number, pitch: number, out = 1): THREE.Vector3 {
  const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180;
  return v3(Math.sin(a) * Math.cos(b) * R * out, Math.sin(b) * R * SY * out, Math.cos(a) * Math.cos(b) * R * 0.96 * out);
}
/** Kleines Teil flach auf die Kopfoberfläche legen. */
function stick(g: THREE.BufferGeometry, yaw: number, pitch: number, out = 1, roll = 0): THREE.BufferGeometry {
  const m = new THREE.Matrix4().compose(on(yaw, pitch, out), new THREE.Quaternion().setFromEuler(new THREE.Euler((-pitch * Math.PI) / 180, (yaw * Math.PI) / 180, (roll * Math.PI) / 180, 'YXZ')), v3(1, 1, 1));
  return g.applyMatrix4(m);
}
const disc = (w: number, h: number, d: number) => new THREE.SphereGeometry(1, 18, 12).scale(w, h, d);

function lock(path: [number, number, number?][], w: number, c: [string, string]): THREE.BufferGeometry {
  const g = limb(path.map(([y, p, o]) => on(y, p, o ?? 1.06)), (t) => w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.77)), 0.7) + 0.004, 10, 8);
  return tint(g, c[0], c[1]);
}

function face(look: Look, mood: Mood): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [], dark = '#35202a';
  for (const s of [-1, 1]) {
    if (mood === 'cheer') {
      const arc = new THREE.TorusGeometry(0.05, 0.0125, 6, 14, Math.PI);
      out.push(tint(stick(arc, s * 23, -4, 1.005), dark));
    } else {
      out.push(tint(stick(disc(0.05, 0.078, 0.016), s * 23, -3, 0.995), dark));
      out.push(tint(stick(disc(0.036, 0.046, 0.012), s * 23, -7.5, 1.022), look.iris));
      out.push(tint(stick(disc(0.018, 0.022, 0.01), s * 23 - 3.4, 2.4, 1.04), '#ffffff'));
      out.push(tint(stick(disc(0.009, 0.011, 0.008), s * 23 + 3.2, -8, 1.045), '#ffffff'));
    }
    const lift = mood === 'focus' ? 11.5 : 15, roll = mood === 'focus' ? s * 8 : s * -3;
    out.push(tint(stick(new THREE.CapsuleGeometry(0.0105, 0.062, 4, 8).rotateZ(Math.PI / 2), s * 23.5, lift, 1.015, roll), look.hair[0]));
    out.push(tint(stick(disc(0.052, 0.033, 0.012), s * 40, -19, 0.985), look.cheek, look.skin[1]));
    out.push(tint(ball(0.072, v3(s * 0.355, -0.045, -0.005), [0.62, 1, 0.85]), look.skin[0], look.skin[1]));
  }
  out.push(tint(stick(disc(0.021, 0.016, 0.018), 0, -11, 1.0), look.skin[0]));
  if (mood === 'cheer' || mood === 'smile') {
    const w = mood === 'cheer' ? 0.062 : 0.046;
    const mouth = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(w, w * 0.95, 0.02);
    out.push(tint(stick(mouth, 0, -20.5, 0.99), '#8f2338'), tint(stick(disc(w * 0.55, w * 0.32, 0.012), 0, -27.5, 1.012), '#ff8a93'));
  } else out.push(tint(stick(new THREE.TorusGeometry(0.032, 0.0085, 6, 12, Math.PI * 0.8).rotateZ(Math.PI * 1.1), 0, -21, 1.0), '#8f2338'));
  return out;
}

function hair(look: Look): THREE.BufferGeometry[] {
  const c = look.hair, out: THREE.BufferGeometry[] = [];
  const cap = new THREE.SphereGeometry(R * 1.075, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(1, 0.98, 1).rotateX(-0.62);
  out.push(tint(cap, c[0], c[1]));
  const shag: [number, number][] = [[95, -28], [118, -36], [142, -38], [166, -40], [190, -40], [214, -38], [238, -36], [262, -28]];
  if (look.style === 'pony') {
    for (const [a, b, w] of [[-52, -4, 0.062], [-34, 17, 0.07], [-12, 24, 0.072], [12, 26, 0.07], [36, 20, 0.066], [54, -6, 0.06]]) out.push(lock([[a * 0.35 + 8, 62], [a * 0.8, 42, 1.12], [a, b, 1.07]], w, c));
    out.push(lock([[-66, 25, 1.05], [-72, -8, 1.1], [-66, -36, 1.06]], 0.045, c), lock([[66, 25, 1.05], [72, -8, 1.1], [66, -36, 1.06]], 0.045, c));
    for (const [a, b] of shag) out.push(lock([[a, 25], [a, 0, 1.09], [180 + (a - 180) * 0.7, b * 0.7, 1.04]], 0.07, c));
    const tail = limb([v3(0, 0.2, -0.34), v3(0.02, 0.26, -0.52), v3(0.06, 0.02, -0.68), v3(0.02, -0.26, -0.62), v3(0.1, -0.44, -0.7)], (t) => 0.035 + 0.1 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.1)) , 18, 12);
    out.push(tint(tail, c[1], c[0]), tint(new THREE.TorusGeometry(0.058, 0.026, 8, 16).rotateX(0.5).translate(0, 0.215, -0.39), look.accent));
    for (const s of [-1, 1]) out.push(tint(ball(0.07, v3(s * 0.085, 0.265, -0.4), [1.15, 0.75, 0.45]), look.accent));
  } else if (look.style === 'messy') {
    for (const [a, b, w] of [[-58, 4, 0.06], [-40, 20, 0.07], [-20, 27, 0.075], [2, 22, 0.075], [22, 30, 0.07], [42, 18, 0.068], [60, 2, 0.058]]) out.push(lock([[a * 0.3 - 12, 66, 1.08], [a * 0.75, 46, 1.17], [a + 7, b, 1.1]], w, c));
    for (let i = 0; i < 9; i++) { const a = i * 40 + 14; out.push(lock([[a, 70, 1.04], [a, 58, 1.2], [a + 22, 44, 1.3 - (i % 3) * 0.06]], 0.062, c)); }
    for (const [a, b] of shag) out.push(lock([[a, 30], [a, 4, 1.12], [a + 5, b, 1.12]], 0.075, c));
  } else if (look.style === 'buns') {
    for (const [a, b, w] of [[-50, -2, 0.056], [-32, 14, 0.068], [-11, 18, 0.07], [11, 18, 0.07], [32, 14, 0.068], [50, -2, 0.056]]) out.push(lock([[a * 0.4, 62], [a * 0.85, 42, 1.11], [a, b, 1.075]], w, c));
    for (const [a, b] of shag) out.push(lock([[a, 25], [a, 0, 1.1], [a, b * 0.8, 1.05]], 0.072, c));
    for (const s of [-1, 1]) out.push(tint(ball(0.15, v3(s * 0.27, 0.35, -0.05), [1, 0.96, 1], 20), c[0], c[1]), tint(new THREE.TorusGeometry(0.1, 0.028, 8, 18).rotateX(Math.PI / 2).rotateZ(s * -0.68).translate(s * 0.215, 0.275, -0.05), look.accent));
  } else {
    for (const [a, b, w] of [[-56, -4, 0.056], [-37, 8, 0.062], [-15, 12, 0.064], [8, 9, 0.064], [30, 13, 0.062], [52, -2, 0.056]]) out.push(lock([[a * 0.8, 44, 1.0], [a * 0.92, 30, 1.07], [a - 4, b, 1.09]], w, c));
    for (const [a, b] of shag) out.push(lock([[a, 22, 1.0], [a, -4, 1.1], [a, b, 1.09]], 0.074, c));
  }
  return out;
}

function hat(look: Look): THREE.BufferGeometry[] {
  const [a, b] = look.hatTone;
  if (look.hat === 'visor') {
    const band = new THREE.CylinderGeometry(R * 1.13, R * 1.15, 0.085, 34, 1, true).rotateX(-0.16).translate(0, 0.15, -0.005);
    const brim = new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.022, 30, 1, false, -1.15, 2.3).scale(1, 1, 1.62).rotateX(0.13).translate(0, 0.155, 0.02);
    return [tint(band, a), tint(brim, b), tint(ball(0.04, v3(0, 0.185, R * 1.16), [1, 1, 0.4]), '#ffd23e')];
  }
  if (look.hat === 'bucket') {
    return [tint(new THREE.SphereGeometry(R * 1.17, 30, 14, 0, Math.PI * 2, 0, Math.PI * 0.42).scale(1, 0.98, 1).translate(0, 0.045, -0.01), a, b),
      tint(new THREE.LatheGeometry([[R * 1.1, 0.14], [R * 1.44, 0.062], [R * 1.42, 0.085], [R * 1.1, 0.17]].map(([x, y]) => new THREE.Vector2(x, y)), 36), a), tint(new THREE.CylinderGeometry(R * 1.155, R * 1.165, 0.055, 34, 1, true).translate(0, 0.17, -0.01), look.accent)];
  }
  if (look.hat === 'cap') {
    return [tint(new THREE.SphereGeometry(R * 1.17, 34, 16, 0, Math.PI * 2, 0, Math.PI * 0.42).rotateX(-0.14).translate(0, 0.035, -0.01), a, b),
      tint(new THREE.CylinderGeometry(R * 1.1, R * 1.1, 0.024, 30, 1, false, -1.05, 2.1).scale(1.02, 1, 1.72).rotateX(0.2).translate(0, 0.165, 0.02), look.accent), tint(ball(0.035, v3(0, R * 1.17 + 0.03, -0.06)), look.accent), tint(ball(0.062, v3(0, 0.285, R * 1.0), [1, 0.9, 0.35]), '#ffffff')];
  }
  if (look.hat === 'crown') {
    const rim = new THREE.CylinderGeometry(R * 0.86, R * 0.8, 0.13, 30, 1, true).translate(0, 0.37, -0.03), out = [tint(rim, a, b), tint(new THREE.TorusGeometry(R * 0.8, 0.018, 6, 30).rotateX(Math.PI / 2).translate(0, 0.31, -0.03), a)];
    for (let i = 0; i < 8; i++) {
      const w = (i / 8) * Math.PI * 2, x = Math.sin(w) * R * 0.84, z = Math.cos(w) * R * 0.84 - 0.03;
      out.push(tint(new THREE.ConeGeometry(0.062, 0.14, 8).translate(x, 0.49, z), a, b), tint(ball(0.026, v3(x, 0.57, z), [1, 1, 1], 8), i % 2 ? '#ff5d6c' : '#5ab0ff'));
    }
    return out;
  }
  if (look.hat === 'ears') {
    const out = [tint(new THREE.TorusGeometry(R * 1.12, 0.026, 8, 30, Math.PI).translate(0, 0.02, 0), look.accent)];
    for (const s of [-1, 1]) {
      const ear = (w: number, h: number, d: number, z: number) => new THREE.SphereGeometry(1, 16, 12).scale(w, h, d).translate(0, h * 0.9, z).rotateZ(s * -0.2).translate(s * 0.15, 0.32, 0);
      out.push(tint(ear(0.088, 0.27, 0.05, 0), a), tint(ear(0.05, 0.21, 0.03, 0.034), b));
    }
    return out;
  }
  if (look.hat === 'party') {
    return [tint(new THREE.ConeGeometry(0.2, 0.46, 26).translate(0, 0.55, -0.02).rotateX(-0.1), a, b), tint(new THREE.TorusGeometry(0.19, 0.028, 8, 24).rotateX(Math.PI / 2).translate(0, 0.33, -0.05), '#ffffff'),
      tint(ball(0.06, v3(0, 0.79, -0.1)), '#ffffff'), ...[0, 1, 2, 3, 4].map((i) => tint(ball(0.026, v3(Math.sin(i * 1.26) * 0.12, 0.48 + (i % 2) * 0.08, Math.cos(i * 1.26) * 0.12 - 0.05), [1, 1, 1], 8), '#ffffff'))];
  }
  return [];
}

export function buildHead(look: Look, mood: Mood): THREE.BufferGeometry[] {
  const skull = new THREE.SphereGeometry(R, 34, 24).scale(1, SY, 0.96), p = skull.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / R;
    if (y < -0.15) { const k = 1 - Math.pow((-y - 0.15) / 0.85, 1.7) * 0.2; p.setX(i, p.getX(i) * k); }
  }
  skull.computeVertexNormals();
  return [tint(skull, look.skin[0], look.skin[1]), ...face(look, mood), ...hair(look), ...hat(look)];
}
