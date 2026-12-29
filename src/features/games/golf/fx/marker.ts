import * as THREE from 'three';
import type { Fields } from '../world/fields';
import { wind } from '../world/soft';

/** Zielring, der sich dem Gelände anschmiegt und sanft pulsiert. */
export class Marker {
  readonly mesh: THREE.Mesh;
  private readonly flat: THREE.BufferAttribute;
  private readonly mat: THREE.ShaderMaterial;
  private readonly fields: Fields;
  constructor(fields: Fields, color: string, pulse = true) {
    this.fields = fields;
    const g = new THREE.RingGeometry(0.02, 1, 56, 6).rotateX(-Math.PI / 2);
    this.flat = (g.attributes.position as THREE.BufferAttribute).clone();
    g.setAttribute('aFlat', this.flat);
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      uniforms: { uTime: wind.time, c: { value: new THREE.Color(color) }, uOpacity: { value: 1 }, uPulse: { value: pulse ? 1 : 0 } },
      vertexShader: 'attribute vec3 aFlat; varying vec2 f; void main(){ f = aFlat.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uTime, uOpacity, uPulse; uniform vec3 c; varying vec2 f;
        float band(float r, float at, float w, float px){ return smoothstep(w + px, w - px, abs(r - at)); }
        void main(){ float r = length(f), px = fwidth(r);
          float wave = fract(uTime * .55), a = band(r, .9, .055, px) + band(r, .1, .06, px) + .2 * smoothstep(1., .2, r);
          a += uPulse * band(r, wave * .84, .03, px) * (1. - wave) * .9;
          gl_FragColor = vec4(c, min(a, 1.) * uOpacity * smoothstep(1., 1. - px * 1.5, r));
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
  }
  set(x: number, z: number, radius: number): void {
    const p = this.mesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const px = this.flat.getX(i) * radius + x, pz = this.flat.getZ(i) * radius + z; p.setXYZ(i, px, Math.max(this.fields.height(px, pz), 0) + 0.12, pz); }
    p.needsUpdate = true;
  }
  set color(c: string) { this.mat.uniforms.c.value.set(c); }
  set opacity(v: number) { this.mat.uniforms.uOpacity.value = v; }
}
