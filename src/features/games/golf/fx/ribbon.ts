import * as THREE from 'three';
import { wind } from '../world/soft';
import type { Point } from '../model/flight';

export interface RibbonStyle { color: string; core: string; width: number; dash?: number; taper?: 'tail' | 'ends'; opacity?: number }

/** Leuchtendes Band mit fester Breite in Bildpunkten. Der Speicher wird einmal angelegt und nur noch neu befüllt. */
export class Ribbon {
  readonly mesh: THREE.Mesh;
  private readonly pos: THREE.BufferAttribute;
  private readonly len: THREE.BufferAttribute;
  private readonly line: Float32Array;
  private count = 0;

  private readonly max: number;
  private readonly style: RibbonStyle;
  constructor(max: number, style: RibbonStyle) {
    this.max = max; this.style = style;
    const g = new THREE.BufferGeometry(), side = new Float32Array(max * 2), index: number[] = [];
    this.line = new Float32Array(max * 3);
    this.pos = new THREE.BufferAttribute(new Float32Array(max * 6), 3).setUsage(THREE.DynamicDrawUsage);
    this.len = new THREE.BufferAttribute(new Float32Array(max * 4), 2).setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < max; i++) { side[i * 2] = -1; side[i * 2 + 1] = 1; if (i < max - 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
    g.setAttribute('position', this.pos); g.setAttribute('aLen', this.len); g.setAttribute('aSide', new THREE.BufferAttribute(side, 1)); g.setIndex(index);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTime: wind.time, cGlow: { value: new THREE.Color(style.color) }, cCore: { value: new THREE.Color(style.core) }, uDash: { value: style.dash ?? 0 }, uOpacity: { value: style.opacity ?? 1 }, uHeat: { value: 0 } },
      vertexShader: 'attribute float aSide; attribute vec2 aLen; varying float s; varying vec2 l; void main(){ s = aSide; l = aLen; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uTime, uDash, uOpacity, uHeat; uniform vec3 cGlow, cCore; varying float s; varying vec2 l;
        void main(){ float d = abs(s);
          // Hitze: Der Rand züngelt, und der helle Kern wird zum Ende hin schmal
          d *= 1.0 + uHeat * (.2 * sin(l.x * 1.7 + uTime * 24.0) + .16 * sin(l.x * 3.9 + uTime * 37.0 + s * 3.0));
          float hot = uHeat * (1.0 - l.y * .55), core = 1.0 - smoothstep(.3 - .28 * hot, .46 - .1 * hot, d), glow = (1.0 - smoothstep(.25 + .2 * uHeat, 1.0, d)) * mix(.55, .92, uHeat);
          float a = max(core, glow);
          if (uDash > 0.0) { float k = abs(fract(l.x / uDash - uTime * .7) - .5) * 2.0; a *= smoothstep(.36, .5, k); }
          else a *= ${style.taper === 'tail' ? 'smoothstep(0.0, .85, l.y)' : '1.0'};
          gl_FragColor = vec4(mix(cGlow, cCore, core), a * uOpacity);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    g.setDrawRange(0, 0);
  }
  /** Neue Farben und Breite. `heat` von 0 bis 1 macht aus dem Band eine Flamme, etwa für den Turbo. */
  dye(color: string, core: string, width: number, heat = 0): void {
    const { cGlow, cCore, uHeat } = (this.mesh.material as THREE.ShaderMaterial).uniforms;
    cGlow.value.set(color); cCore.value.set(core); uHeat.value = heat; this.style.width = width;
  }
  set opacity(v: number) { (this.mesh.material as THREE.ShaderMaterial).uniforms.uOpacity.value = v * (this.style.opacity ?? 1); }

  /** Punkte gleichmäßig auf die feste Stückzahl verteilen. */
  setPath(points: Point[]): void {
    this.count = points.length < 2 ? 0 : Math.min(this.max, Math.max(2, points.length));
    for (let i = 0; i < this.count; i++) {
      const k = (i / (this.count - 1)) * (points.length - 1), a = points[Math.floor(k)], b = points[Math.min(points.length - 1, Math.floor(k) + 1)], f = k - Math.floor(k);
      for (let n = 0; n < 3; n++) this.line[i * 3 + n] = a[n] + (b[n] - a[n]) * f;
    }
  }
  /** Für den Schweif: jeder Punkt wird aus der Flugbahn gelesen. */
  sample(n: number, at: (t: number, out: THREE.Vector3) => void): void {
    this.count = Math.min(this.max, n);
    for (let i = 0; i < this.count; i++) { at(i / (this.count - 1), Ribbon.t.p); Ribbon.t.p.toArray(this.line, i * 3); }
  }
  clear(): void { this.count = 0; }

  private static readonly t = { p: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), d: new THREE.Vector3(), v: new THREE.Vector3() };
  /** Einmal pro Bild zur Kamera drehen. */
  face(camera: THREE.PerspectiveCamera, viewHeight: number): void {
    const { p, a, b, d, v } = Ribbon.t, n = this.count, unit = (2 * Math.tan((camera.fov * Math.PI) / 360)) / viewHeight;
    this.mesh.geometry.setDrawRange(0, Math.max(0, n - 1) * 6);
    let length = 0;
    for (let i = 0; i < n; i++) {
      p.fromArray(this.line, i * 3);
      a.fromArray(this.line, Math.max(0, i - 1) * 3); b.fromArray(this.line, Math.min(n - 1, i + 1) * 3);
      if (i) length += p.distanceTo(a);
      v.copy(camera.position).sub(p);
      const t = n > 1 ? i / (n - 1) : 0, dist = v.length();
      const thin = this.style.taper === 'tail' ? 0.12 + 0.88 * t : this.style.taper === 'ends' ? Math.min(1, t * 14 + 0.25) : 1;
      d.copy(b).sub(a).cross(v).normalize().multiplyScalar(this.style.width * 0.5 * dist * unit * thin);
      this.pos.setXYZ(i * 2, p.x - d.x, p.y - d.y, p.z - d.z); this.pos.setXYZ(i * 2 + 1, p.x + d.x, p.y + d.y, p.z + d.z);
      this.len.setXY(i * 2, length, t); this.len.setXY(i * 2 + 1, length, t);
    }
    this.pos.needsUpdate = this.len.needsUpdate = true;
  }
}
