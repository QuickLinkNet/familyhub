import * as THREE from 'three';
import type { Fields } from './fields';
import { C, col } from './palette';
import { evenings } from './mood';
import { wind } from './soft';

const HEAD = /* glsl */ `
uniform sampler2D uShape, uRelief;
uniform vec4 uArea;
uniform vec3 cRoughDark, cRough, cRoughLight, cFairA, cFairB, cGreenA, cGreenB, cFringe, cSand, cSandDark, cWet, cRock;
uniform float uGrid, uTime, uEvening;
varying vec3 vWorld;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fb(vec2 p){ return vn(p)*.5 + vn(p*2.1+3.7)*.3 + vn(p*4.3+9.1)*.2; }
float edge(float d, float w){ return smoothstep(-w, w, d); }
float high(vec2 p){ return texture2D(uRelief, (p - uArea.xy) / uArea.z + 0.5).r; }
// Ein Punkt auf jedem Stück Rasterlinie. q: längs und quer zur Linie, axis: ihre Richtung
float dot2(vec2 q, vec2 axis, float px){
  float cell = floor(q.x / 1.5), lane = floor(q.y / 1.5 + .5);
  vec2 a = (axis * cell + axis.yx * lane) * 1.5;
  float drop = high(a) - high(a + axis * 1.5), at = fract(uTime * drop * 8.), size = max(.06, px * 1.1);
  float d = length(vec2(q.x - (cell + at) * 1.5, q.y - lane * 1.5));
  return (1. - smoothstep(size, size + px, d)) * smoothstep(0., .1, at) * smoothstep(1., .9, at) * smoothstep(.01, .022, abs(drop)) * smoothstep(.13, .05, px);
}`;

const COLOR = /* glsl */ `
vec2 p = vWorld.xz;
vec2 uvF = (p - uArea.xy) / uArea.z + 0.5;
vec4 s = texture2D(uShape, uvF);
vec4 r = texture2D(uRelief, uvF);
float px = max(fwidth(p.x) + fwidth(p.y), 0.02);
float wob = (vn(p * 1.7) - .5) * .55;
float big = fb(p * .045), fine = fb(p * .9), micro = vn(p * 9.0);
float fadeMicro = clamp(1.0 - px * 6.0, 0.0, 1.0);
vec3 c = mix(cRoughDark, cRough, smoothstep(.25, .6, big));
c = mix(c, cRoughLight, smoothstep(.52, .8, fb(p * .11 + 7.)) * .75);
c *= .93 + .14 * fine;
c *= 1.0 + (micro - .5) * .22 * fadeMicro;
// Fels an steilen Hängen
float steep = 1.0 - normalize(vNormalW).y;
c = mix(c, cRock * (.8 + .4 * fine), smoothstep(.3, .46, steep) * smoothstep(2.0, 0.0, s.g + 2.0));
// Strand
float land = r.g + wob * 1.4;
float beach = smoothstep(9.0, 6.6, land);
vec3 sandC = mix(cSand, cSandDark, smoothstep(.45, .85, fine) * .5) * (.97 + .06 * micro);
c = mix(c, sandC, beach);
c = mix(c, cWet, smoothstep(.42, .1, r.r + wob * .12) * beach);
// Fairway mit Mähstreifen
float stripe = smoothstep(-.12, .12, sin((p.y * .94 - p.x * .34) * .62));
vec3 fair = mix(cFairA, cFairB, stripe) * (.96 + .08 * fine);
float w = max(px, .12);
c = mix(c, cFringe, edge(s.r + wob + 1.6, w + .35));
c = mix(c, fair, edge(s.r + wob * .4, w));
// Abschlag
float ts = smoothstep(-.1, .1, sin(p.x * 2.4));
c = mix(c, cFringe * .96, edge(s.a + .75 + wob * .3, w));
c = mix(c, mix(cFairA, cFairB, ts) * (.97 + .06 * micro), edge(s.a, w * .6));
// Grün mit Karomuster
float ga = smoothstep(-.1, .1, sin((p.x + p.y) * .85)), gb = smoothstep(-.1, .1, sin((p.x - p.y) * .85));
c = mix(c, cFringe, edge(s.g + 2.1 + wob * .3, w));
c = mix(c, mix(cGreenA, cGreenB, (ga + gb) * .5), edge(s.g, w));
// Bunker mit Harkspuren und Graskante
float rake = sin(length(p * vec2(1., 1.3)) * 7.) * .5 + .5;
c = mix(c, cFringe * .82, edge(s.b + .5, w) * (1. - edge(s.b, w)));
c = mix(c, mix(cSand, cSandDark, rake * .22 * clamp(1. - px * 3., 0., 1.) + smoothstep(1.2, .0, s.b) * .55), edge(s.b, w * .7));
// Lesehilfe auf dem Grün: Raster folgt dem Gelände
if (uGrid > 0.0) {
  vec2 g = abs(fract(p / 1.5) - .5) * 1.5;
  float line = 1. - smoothstep(.0, px * .9 + .025, min(.75 - g.x, .75 - g.y));
  float level = clamp((r.r - 5.6) * .42 + .5, 0., 1.);
  vec3 gc = mix(vec3(.1, .55, 1.), vec3(1., .42, .2), level);
  c = mix(c, gc, line * edge(s.g, w) * uGrid);
  // Helle Punkte laufen auf den Linien bergab, je steiler, desto schneller. In jedem Feld gilt ein Tempo, sonst zerliefen sie
  float dots = max(dot2(p.xy, vec2(1., 0.), px), dot2(p.yx, vec2(0., 1.), px));
  c = mix(c, vec3(1.), dots * edge(s.g, w) * uGrid);
}
c *= mix(vec3(1.), vec3(.5, .62, .6), r.b);
float cloud = vn(p * .011 + uTime * vec2(.022, .009)) * .65 + vn(p * .031 + uTime * vec2(.03, .012)) * .35;
c *= 1. - .2 * smoothstep(.5, .72, cloud) * smoothstep(20., 60., length(p));
// Im warmen Abendlicht bliebe Grün sonst stumpf
c = mix(c, c * vec3(.92, 1.16, .84), uEvening * smoothstep(.0, .12, c.g - max(c.r, c.b)));
diffuseColor.rgb = c;`;

export function buildTerrain(f: Fields, segments = 340): { mesh: THREE.Mesh; grid: { value: number } } {
  const { area } = f.hole;
  const geo = new THREE.PlaneGeometry(area.size, area.size, segments, segments);
  geo.rotateX(-Math.PI / 2);
  geo.translate(area.cx, 0, area.cz);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, f.height(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();

  const grid = { value: 0 };
  const mat = new THREE.MeshLambertMaterial();
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      uShape: { value: f.shape }, uRelief: { value: f.relief }, uArea: { value: new THREE.Vector4(area.cx, area.cz, area.size, 0) }, uGrid: grid, uTime: wind.time, uEvening: evenings,
      cRoughDark: { value: col(C.roughDark) }, cRough: { value: col(C.rough) }, cRoughLight: { value: col(C.roughLight) },
      cFairA: { value: col(C.fairwayA) }, cFairB: { value: col(C.fairwayB) }, cGreenA: { value: col(C.greenA) }, cGreenB: { value: col(C.greenB) },
      cFringe: { value: col(C.fringe) }, cSand: { value: col(C.sand) }, cSandDark: { value: col(C.sandDark) }, cWet: { value: col(C.wetSand) }, cRock: { value: col(C.rock) },
    });
    s.vertexShader = 'varying vec3 vWorld;\nvarying vec3 vNormalW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWorld = position; vNormalW = normal;');
    s.fragmentShader = 'varying vec3 vNormalW;\n' + HEAD + '\n' + s.fragmentShader.replace('#include <color_fragment>', COLOR);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return { mesh, grid };
}
