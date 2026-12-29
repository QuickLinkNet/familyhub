import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { landAt } from '../model/course';
import type { Trunk } from '../model/forest';
import type { Fields } from './fields';
import { evenings } from './mood';
import { rng } from '../model/noise';
import { paint, soft, wind } from './soft';

/** Laternen am Weg vom Abschlag zum Grün. */
const POSTS: [number, number][] = [[-6.4, -9], [8.7, -4.6], [-24, -38], [-40, -72], [-47, -108], [-38, -142], [-14, -170], [8, -176], [43, -188], [40, -207], [6, -203]];

function lantern(): THREE.BufferGeometry[] {
  return [
    paint(new THREE.CylinderGeometry(0.05, 0.08, 2.1, 8).translate(0, 1.05, 0), '#5a4334', '#7b5a42'),
    paint(new THREE.CylinderGeometry(0.2, 0.15, 0.08, 10).translate(0, 2.12, 0), '#33506b'),
    paint(new THREE.ConeGeometry(0.3, 0.24, 10).translate(0, 2.7, 0), '#33506b', '#4c7396'),
  ];
}
const glass = () => paint(new THREE.CylinderGeometry(0.19, 0.14, 0.42, 10).translate(0, 2.36, 0), '#ffd98a', '#fff0c4');

/** Alles, was abends leuchtet: Laternen, Lichthöfe, Leuchtturmstrahl und Glühwürmchen. */
export function buildLights(f: Fields, glows: { x: number; y: number; z: number; size: number }[], tower: THREE.Vector3): { group: THREE.Group; mirrored: THREE.Object3D[]; posts: Trunk[]; tick: (t: number) => void } {
  const group = new THREE.Group(), at = (x: number, z: number) => f.height(x, z);
  const posts = POSTS.map(([x, z], i) => ({ x, z, s: i < 2 ? 1 : 1.9 }));
  const place = (g: THREE.BufferGeometry, p: { x: number; z: number; s: number }) => g.scale(p.s, p.s, p.s).translate(p.x, at(p.x, p.z) - 0.05, p.z);
  const wood = new THREE.Mesh(mergeGeometries(posts.flatMap((p) => lantern().map((g) => place(g, p))))!, soft({ vertexColors: true, rim: 0.2, fade: true }));
  wood.castShadow = wood.receiveShadow = true;
  const lamp = new THREE.Mesh(mergeGeometries(posts.map((p) => place(glass(), p)))!, soft({ vertexColors: true, rim: 0.2, fade: true, glow: evenings }));
  const halo = halos([...posts.map((p) => ({ x: p.x, y: at(p.x, p.z) + 2.3 * p.s, z: p.z, size: 1.5 * p.s })), ...glows, { x: tower.x, y: tower.y, z: tower.z, size: 9 }]);
  const pool = pools(f, posts), beam = beams(tower), flies = fireflies(f);
  group.add(wood, lamp, pool, halo, beam, flies);
  return {
    posts: posts.map(({ x, z, s }) => [x, z, 0.35 * s]), group, mirrored: [lamp, halo, beam], tick: (t) => { beam.rotation.y = t * 0.55; halo.visible = beam.visible = flies.visible = pool.visible = evenings.value > 0.35; } };
}

const GLOW = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;
const LATE = 'float late = smoothstep(.45, 1., uEvening);';

/** Weiche Lichthöfe, immer zur Kamera gedreht. */
function halos(spots: { x: number; y: number; z: number; size: number }[]): THREE.Mesh {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('spot', new THREE.InstancedBufferAttribute(new Float32Array(spots.flatMap((s) => [s.x, s.y, s.z, s.size])), 4));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    ...GLOW, uniforms: { uEvening: evenings, uTime: wind.time },
    vertexShader: 'attribute vec4 spot; varying vec2 q; varying float s, near; void main(){ q = position.xy; s = spot.x; vec4 m = viewMatrix * vec4(spot.xyz, 1.); near = smoothstep(5., 8., -m.z); m.xy += position.xy * spot.w; m.z += spot.w * .3; gl_Position = projectionMatrix * m; }',
    fragmentShader: `uniform float uEvening, uTime; varying vec2 q; varying float s, near;
      void main(){ ${LATE} float r = length(q), a = pow(max(0., 1. - r), 2.4) * (.93 + .07 * sin(uTime * 5. + s * 3.));
        gl_FragColor = vec4(mix(vec3(1., .55, .2), vec3(1., .9, .62), a), a * late * near * .85);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 5;
  return m;
}

/** Lichtkegel am Boden unter jeder Laterne. */
function pools(f: Fields, posts: { x: number; z: number; s: number }[]): THREE.Mesh {
  const parts = posts.map(({ x, z, s }) => {
    const g = new THREE.RingGeometry(0.01, 1, 24, 5).rotateX(-Math.PI / 2), p = g.attributes.position, flat = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { flat.set([p.getX(i), p.getZ(i)], i * 2); const px = x + p.getX(i) * 3.4 * s, pz = z + p.getZ(i) * 3.4 * s; p.setXYZ(i, px, Math.max(0, f.height(px, pz)) + 0.1, pz); }
    g.setAttribute('flat2', new THREE.BufferAttribute(flat, 2));
    return g;
  });
  const m = new THREE.Mesh(mergeGeometries(parts)!, new THREE.ShaderMaterial({
    ...GLOW, uniforms: { uEvening: evenings }, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    vertexShader: 'attribute vec2 flat2; varying vec2 q; void main(){ q = flat2; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uEvening; varying vec2 q; void main(){ ${LATE} gl_FragColor = vec4(1., .66, .26, pow(max(0., 1. - length(q)), 1.7) * late * .5);\n#include <colorspace_fragment>\n}`,
  }));
  m.renderOrder = 2;
  return m;
}

function beams(tower: THREE.Vector3): THREE.Mesh {
  const long = 150, cone = (turn: number) => new THREE.CylinderGeometry(11, 0.9, long, 20, 1, true).translate(0, long / 2, 0).rotateZ(Math.PI / 2 - 0.03).rotateY(turn);
  const m = new THREE.Mesh(mergeGeometries([cone(0), cone(Math.PI)])!, new THREE.ShaderMaterial({
    ...GLOW, side: THREE.DoubleSide, uniforms: { uEvening: evenings },
    vertexShader: 'varying float far, face; void main(){ far = length(position) / 150.; vec4 w = modelMatrix * vec4(position, 1.); vec3 n = normalize(mat3(modelMatrix) * normal); face = abs(dot(n, normalize(cameraPosition - w.xyz))); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uEvening; varying float far, face; void main(){ ${LATE} float a = pow(1. - min(far, 1.), 1.6) * smoothstep(.0, .75, face) * .3 * late; gl_FragColor = vec4(1., .9, .66, a);\n#include <colorspace_fragment>\n}`,
  }));
  m.position.copy(tower); m.frustumCulled = false; m.renderOrder = 4;
  return m;
}

/** Glühwürmchen rund um den Abschlag und über dem Fairway. */
function fireflies(f: Fields): THREE.Mesh {
  const r = rng(17), n = 90, data = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { let x = 0, z = 0;
    do { const near = i < 45; x = near ? (r() - 0.5) * 30 : -60 + r() * 50; z = near ? 2 - r() * 20 : -25 - r() * 120; } while (landAt(x, z) < 6);
    data.set([x, Math.max(0, f.height(x, z)) + 0.5 + r() * 2.2, z, r()], i * 4); }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('fly', new THREE.InstancedBufferAttribute(data, 4));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    ...GLOW, blending: THREE.NormalBlending, uniforms: { uEvening: evenings, uTime: wind.time },
    vertexShader: `attribute vec4 fly; uniform float uTime; varying vec2 q; varying float on;
      void main(){ q = position.xy; float s = fly.w * 40.; on = smoothstep(.1, .9, sin(uTime * (.9 + fly.w) + s) * .5 + .5);
        vec3 p = fly.xyz + vec3(sin(uTime * .5 + s) * 1.4, sin(uTime * .8 + s * 2.) * .5, cos(uTime * .43 + s * 1.7) * 1.4);
        vec4 m = viewMatrix * vec4(p, 1.); m.xy += position.xy * max(.1, -m.z * .0036); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float uEvening; varying vec2 q; varying float on; void main(){ ${LATE} float r = length(q), a = pow(max(0., 1. - r), 2.) + smoothstep(.28, .12, r); gl_FragColor = vec4(mix(vec3(.7, 1., .2), vec3(1., .95, .45), smoothstep(.3, .0, r)), a * on * late);\n#include <colorspace_fragment>\n}`,
  }));
  m.frustumCulled = false; m.renderOrder = 5;
  return m;
}
