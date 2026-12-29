import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fbm, rng } from '../model/noise';
import { evenings, sunDisc, tone } from './mood';
import { col } from './palette';
import { wind } from './soft';

export function buildSky(): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { a: { value: tone.skyTop }, b: { value: tone.skyMid }, c: { value: tone.skyLow }, halo: { value: tone.halo }, sun: { value: sunDisc }, uEvening: evenings, uTime: wind.time },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 a, b, c, sun, halo; uniform float uEvening, uTime; varying vec3 d;
      float h31(vec3 p){ p = fract(p * vec3(.1031, .11369, .13787)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
      void main(){ vec3 v = normalize(d); float h = max(v.y, 0.0);
        vec3 k = mix(c, b, smoothstep(0.0, 0.16, h)); k = mix(k, a, smoothstep(0.1, 0.62, h));
        float s = max(dot(v, sun), 0.0), late = smoothstep(.45, 1., uEvening);
        k += halo * (pow(s, 12.0) * .25 + late * (pow(s, 5.0) * .2 + pow(s, 60.0) * .5 + pow(s, 700.0) * .6));
        k = mix(k, mix(vec3(1., .74, .22), vec3(1., .95, .62), smoothstep(.9989, .9998, s)), smoothstep(.99875, .9990, s) * late);
        // Erste Sterne hoch oben, weit weg von der Sonne
        vec3 g = v * 95., id = floor(g), at = fract(g) - .5; float n = h31(id);
        float star = step(.986, n) * smoothstep(.34, .04, length(at)) * (.6 + .4 * sin(uTime * (1. + n * 3.) + n * 900.));
        k += star * smoothstep(.2, .55, h) * late * (1. - pow(s, 3.));
        gl_FragColor = vec4(k, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(2600, 32, 20), mat);
  mesh.renderOrder = -10;
  return mesh;
}

function cloudGeometry(seed: number, puffs: number, wide: number): THREE.BufferGeometry {
  const r = rng(seed), parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < puffs; i++) {
    const t = (i / (puffs - 1)) * 2 - 1;
    const size = (1 - t * t * 0.72) * (0.75 + r() * 0.5);
    const g = new THREE.IcosahedronGeometry(size, 2);
    g.translate(t * wide + (r() - 0.5) * 0.5, size * 0.55 + r() * (1 - Math.abs(t)) * 0.9, (r() - 0.5) * 1.1);
    parts.push(g);
    // Kleine Bäusche auf den großen: erst sie machen aus Kugeln eine Wolke
    for (let k = 0; k < 13; k++) {
      const a = r() * 6.28, e = r() * 1.25 + 0.1, s = size * (0.2 + r() * 0.24), c = g.boundingSphere ?? (g.computeBoundingSphere(), g.boundingSphere!);
      parts.push(new THREE.IcosahedronGeometry(s, 1).translate(c.center.x + Math.cos(a) * Math.cos(e) * size * 0.88, c.center.y + Math.sin(e) * size * 0.9, c.center.z + Math.sin(a) * Math.cos(e) * size * 0.88));
    }
  }
  const g = mergeGeometries(parts)!;
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) * 0.18);
  // Normalen halb zur Wolkenmitte ziehen: wirkt wie ein Körper, nicht wie ein Haufen Kugeln
  g.setAttribute('puff', g.attributes.normal.clone());
  const n = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i) / (wide + 1), p.getY(i) * 0.9 - 0.35, p.getZ(i)).normalize();
    w.fromBufferAttribute(n, i).multiplyScalar(0.4).addScaledVector(v, 1).normalize();
    n.setXYZ(i, w.x, w.y, w.z);
  }
  return g;
}

export function buildClouds(): THREE.Group {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { sun: { value: sunDisc }, lo: { value: tone.cloudLow }, hi: { value: tone.cloudHigh }, warm: { value: tone.cloudWarm }, uEvening: evenings },
    vertexShader: `attribute vec3 puff; varying vec3 n, e, w; varying float y; void main(){ y = position.y; vec3 j = puff; vec4 q = vec4(position, 1.0); vec3 k = normal;
      #ifdef USE_INSTANCING
        q = instanceMatrix * q; k = mat3(instanceMatrix) * k; j = mat3(instanceMatrix) * j;
      #endif
      n = normalize(k); e = normalize(j); w = cameraPosition - (modelMatrix * q).xyz; gl_Position = projectionMatrix * modelViewMatrix * q; }`,
    fragmentShader: `uniform vec3 sun, lo, hi, warm; uniform float uEvening; varying vec3 n, e, w; varying float y;
      void main(){ vec3 k = normalize(n); float l = dot(k, sun) * .5 + k.y * .38 + .34 + y * .07;
        vec3 c = mix(lo, hi, smoothstep(.0, .72, l)); c = mix(c, warm, smoothstep(.95, 1.35, l) * .35);
        // Abends leuchten die Ränder zur Sonne hin auf
        float back = pow(max(dot(-normalize(w), sun), 0.), 10.); c = mix(c, warm, back * smoothstep(.5, 1., uEvening) * (.35 + .5 * smoothstep(.3, 1., l)));
        // Vor der Sonnenscheibe reißt die Wolkendecke auf
        float open = smoothstep(.972, .9985, dot(-normalize(w), sun)) * smoothstep(.5, 1., uEvening);
        float soft = smoothstep(.04, .62, dot(normalize(e), normalize(w))) * smoothstep(-.02, .5, y);
        gl_FragColor = vec4(c, soft * (1. - open * .96));
        #include <colorspace_fragment>
      }`,
  });
  const group = new THREE.Group();
  const r = rng(77), m = new THREE.Matrix4();
  for (let kind = 0; kind < 4; kind++) {
    const count = 6;
    const mesh = new THREE.InstancedMesh(cloudGeometry(kind * 13 + 5, 7 + kind * 2, 2.2 + kind * 0.7), mat, count);
    for (let i = 0; i < count; i++) {
      const a = ((i * 4 + kind) / (count * 4)) * Math.PI * 2 + (r() - 0.5) * 0.12;
      const dist = 1500 + r() * 500;
      const size = 80 + r() * 75;
      m.compose(new THREE.Vector3(Math.sin(a) * dist, 30 + r() * 60, -Math.cos(a) * dist),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a + (r() - 0.5) * 0.5, 0)), new THREE.Vector3(size, size * (0.8 + r() * 0.35), size));
      mesh.setMatrixAt(i, m);
    }
    mesh.frustumCulled = false;
    mesh.renderOrder = -5;
    group.add(mesh);
  }
  return group;
}

/** Ferne Inseln am Horizont geben Tiefe. */
export function buildFarIslands(): THREE.Mesh {
  const parts: THREE.BufferGeometry[] = [];
  const spots = [[-620, -980, 300, 130, 1], [-250, -1250, 260, 170, 2], [330, -1150, 340, 120, 3], [760, -900, 220, 150, 4], [900, -420, 200, 90, 5], [-980, -420, 300, 160, 6], [120, -1500, 420, 210, 7]];
  for (const [x, z, w, h, seed] of spots) {
    const g = new THREE.PlaneGeometry(2, 2, 44, 44).rotateX(-Math.PI / 2);
    const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), pz = p.getZ(i), d = Math.hypot(px, pz);
      const n = fbm(px * 2.2 + seed * 9, pz * 2.2 + seed * 5, 4);
      const y = Math.max(-0.05, (1 - d * 1.05) * (0.35 + n * 1.25) - 0.12);
      p.setXYZ(i, x + px * w, y * h, z + pz * w);
      k.set('#f3e7c4').lerp(col('#5fae7c'), Math.min(1, Math.max(0, y * 14 - 0.4))).lerp(col('#4d92a4'), Math.min(1, Math.max(0, y * 1.7)));
      k.toArray(c, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    parts.push(g);
  }
  return new THREE.Mesh(mergeGeometries(parts)!, new THREE.MeshLambertMaterial({ vertexColors: true }));
}
