import * as THREE from 'three';

interface Ring { mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; age: number; life: number }
const FRONT = new THREE.Vector3(0, 0, 1);

/** Ringe, die mitten im Bild aufgehen wie ein Knall: am Schläger, im Flug, beim Einschlag. Ein kleiner Vorrat für alle. */
export class Booms {
  readonly group = new THREE.Group();
  private readonly rings: Ring[];
  private next = 0;
  constructor(count = 4) {
    const plane = new THREE.PlaneGeometry(2, 2);
    this.rings = Array.from({ length: count }, () => {
      const mesh = new THREE.Mesh(plane, new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: { c: { value: new THREE.Color() }, k: { value: 0 } },
        vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec3 c; uniform float k; varying vec2 q;
          void main(){ float r = length(q), open = 1.0 - pow(1.0 - k, 3.0), at = open * .9, wide = mix(.3, .05, open);
            float a = smoothstep(wide, 0.0, abs(r - at)) + .35 * smoothstep(at, 0.0, r) * (1.0 - open);
            a *= (1.0 - k) * step(r, 1.0);
            if (a < .01) discard;
            gl_FragColor = vec4(mix(c, vec3(1.0), .35 * (1.0 - open)), a);
            #include <colorspace_fragment>
          }`,
      }));
      mesh.renderOrder = 6; mesh.visible = false; mesh.frustumCulled = false;
      this.group.add(mesh);
      return { mesh, age: 0, life: 1 };
    });
  }
  /** `along`: Der Ring steht quer zu dieser Richtung, der Ball fliegt mitten hindurch. */
  fire(at: THREE.Vector3Like, size: number, color: string, along: THREE.Vector3, life = 0.5): void {
    const ring = this.rings[this.next], { mesh } = ring;
    this.next = (this.next + 1) % this.rings.length;
    ring.age = 0; ring.life = life;
    mesh.position.copy(at); mesh.scale.setScalar(size); mesh.quaternion.setFromUnitVectors(FRONT, along);
    mesh.material.uniforms.c.value.set(color); mesh.material.uniforms.k.value = 0;
    mesh.visible = true;
  }
  tick(dt: number): void {
    for (const ring of this.rings) {
      if (!ring.mesh.visible) continue;
      ring.age += dt;
      ring.mesh.material.uniforms.k.value = Math.min(1, ring.age / ring.life);
      if (ring.age >= ring.life) ring.mesh.visible = false;
    }
  }
}
