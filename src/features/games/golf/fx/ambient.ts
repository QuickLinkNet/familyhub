import * as THREE from 'three';
import { rng } from '../model/noise';
import { wind } from '../world/soft';

/** Leben in der Luft: Blütenblätter im Wind und Möwen. Bewegung rechnet allein die Grafikkarte. */
export function buildAmbient(light: boolean): THREE.Group {
  const group = new THREE.Group(), r = rng(31);
  const petals = new THREE.InstancedBufferGeometry(), n = light ? 45 : 110;
  petals.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.25, 0, 0.12, -0.5, 0.5, 0, 0.1, 0, 0.1, 0.5], 3)); petals.setIndex([0, 1, 3, 1, 2, 3]);
  petals.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, () => r())), 4));
  const petal = new THREE.Mesh(petals, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uTime: wind.time, a: { value: new THREE.Color('#ff9dc0') }, b: { value: new THREE.Color('#ffe3ec') } },
    vertexShader: `attribute vec4 seed; uniform float uTime; varying float k;
      mat3 ry(float a){ float s = sin(a), c = cos(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); } mat3 rx(float a){ float s = sin(a), c = cos(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
      void main(){ float t = uTime * (.05 + seed.w * .03) + seed.x; float f = fract(t); k = seed.y;
        vec3 o = vec3(mix(-20., 22., f), 18. - f * 9. * (.5 + seed.y) + sin(uTime * 1.3 + seed.z * 20.) * .5, mix(-26., 5., fract(seed.z * 7.3 + floor(t) * .37)) + sin(uTime * .8 + seed.x * 30.) * .8);
        vec3 p = ry(uTime * (1. + seed.y) + seed.z * 9.) * rx(uTime * 2.1 + seed.x * 9.) * position * (.11 + seed.w * .09) * smoothstep(5., 13., distance(o, cameraPosition));
        gl_Position = projectionMatrix * viewMatrix * vec4(o + p, 1.); }`,
    fragmentShader: 'uniform vec3 a, b; varying float k; void main(){ gl_FragColor = vec4(mix(a, b, k), 1.);\n#include <colorspace_fragment>\n}',
  }));
  const gulls = new THREE.InstancedBufferGeometry(), m = 9;
  // Körper, zwei Flügel mit Knick
  gulls.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.7, 0.16, 0, 0, -0.16, 0, 0, 0, 0, 0.6, 1.1, 0.1, -0.12, 1, 0, 0.32, 2.3, 0, 0.35, -1.1, 0.1, -0.12, -1, 0, 0.32, -2.3, 0, 0.35], 3));
  gulls.setIndex([0, 1, 2, 2, 1, 3, 1, 4, 5, 4, 6, 5, 2, 8, 7, 7, 8, 9]);
  gulls.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: m * 4 }, () => r())), 4));
  const gull = new THREE.Mesh(gulls, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uTime: wind.time },
    vertexShader: `attribute vec4 seed; uniform float uTime; varying float w;
      void main(){ vec3 p = position; float x = abs(p.x); w = x; float beat = sin(uTime * (5. + seed.x * 2.) + seed.y * 6.) * smoothstep(-.3, .5, sin(uTime * .5 + seed.z * 6.)) + .25;
        p.y += beat * x * .42 - x * x * .06;
        float a = uTime * (.05 + seed.x * .03) + seed.y * 6.28, R = 40. + seed.z * 42.; float s = sin(-a), c = cos(-a);
        p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z) * (.85 + seed.w * .4);
        gl_Position = projectionMatrix * viewMatrix * vec4(p + vec3(48. + cos(a) * R, 27. + seed.w * 16. + sin(uTime * .4 + seed.x * 9.) * 2., -112. + sin(a) * R), 1.); }`,
    fragmentShader: 'varying float w; void main(){ gl_FragColor = vec4(mix(vec3(1.), vec3(.36, .42, .5), smoothstep(1.7, 2.1, w)), 1.);\n#include <colorspace_fragment>\n}',
  }));
  petal.frustumCulled = gull.frustumCulled = false;
  group.add(petal, gull);
  return group;
}
