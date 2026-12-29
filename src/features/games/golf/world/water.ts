import * as THREE from 'three';
import { AREA } from '../model/course';
import type { Fields } from './fields';
import { reflection } from './mirror';
import { evenings, sunDisc, tone } from './mood';
import { wind } from './soft';

/** Wasser als eine einzige Fläche: Farbe nach Tiefe, Schaumsaum am Ufer, Sonnenglitzern. */
export function buildWater(f: Fields): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    transparent: true, fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uArea: { value: new THREE.Vector4(AREA.cx, AREA.cz, AREA.size, 0) }, 
    }]),
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      #include <fog_pars_vertex>
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz;
        vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uRelief, uMirror; uniform mat4 uMirrorMatrix; uniform vec4 uArea; uniform float uTime, uEvening; uniform vec3 uSun, cShallow, cMid, cDeep, cSky, cGlint;
      varying vec3 vWorld;
      #include <fog_pars_fragment>
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      float waves(vec2 p){ return vn(p*.22+vec2(uTime*.18,uTime*.1))*.55 + vn(p*.61-vec2(uTime*.2,-uTime*.16))*.3 + vn(p*1.7+vec2(-uTime*.35,uTime*.3))*.15; }
      void main(){
        vec2 p = vWorld.xz;
        vec2 uv = (p - uArea.xy) / uArea.z + .5;
        vec2 q = abs(uv - .5) * 2.;
        float inside = 1. - smoothstep(.9, 1., max(q.x, q.y));
        float depth = mix(6.5, -texture2D(uRelief, uv).r, inside);
        float dist = length(cameraPosition - vWorld);
        float near = 1. - smoothstep(60., 420., dist);
        float w0 = waves(p), e = .35;
        vec3 n = normalize(vec3((w0 - waves(p + vec2(e, 0.))) * 1.5 * near, 1., (w0 - waves(p + vec2(0., e))) * 1.5 * near));
        vec3 v = normalize(cameraPosition - vWorld);
        vec3 c = mix(cShallow, cMid, smoothstep(.1, 1.7, depth));
        c = mix(c, cDeep, smoothstep(2.4, 8.2, depth + (vn(p * .03) - .5) * 2.));
        // Lichtnetz im flachen Wasser
        float ca = abs(vn(p * .75 + uTime * .25) - vn(p * .75 - uTime * .22 + 5.3));
        c += (1. - smoothstep(.0, .07, ca)) * .3 * (1. - smoothstep(.4, 3.6, depth)) * near;
        // Spiegelung: flacher Blick spiegelt stark, Wellen ziehen das Bild senkrecht in die Länge
        vec4 m = uMirrorMatrix * vec4(vWorld, 1.); vec2 muv = m.xy / m.w;
        float rx = vn(p * vec2(.5, 1.6) + vec2(uTime * .35, -uTime * .5)) - .5, ry = vn(p * vec2(.32, 1.15) - vec2(uTime * .3, uTime * .42) + 9.) - .5;
        vec2 off = vec2(rx * .012, ry * .055 + (w0 - .5) * .05);
        vec3 refl = texture2D(uMirror, muv + off).rgb * .4 + texture2D(uMirror, muv + off * 1.7 + vec2(0., .012)).rgb * .3 + texture2D(uMirror, muv + off * .4 - vec2(0., .012)).rgb * .3;
        float flatLook = pow(1. - max(v.y, 0.), 3.5);
        float shine = clamp(flatLook * mix(.46, 1.15, uEvening), 0., .88) * smoothstep(.15, 1.6, depth);
        vec3 hv = normalize(v + uSun), rough = normalize(vec3((w0 - .5) * .5 + rx * .5, 1., (w0 - .5) * .6 + ry * .8));
        float glint = pow(max(dot(n, hv), 0.), 180.) * 1.2 + (pow(max(dot(rough, hv), 0.), 190.) * 3.2 + pow(max(hv.y, 0.), 60.) * .12) * uEvening * smoothstep(.35, .75, vn(p * vec2(.55, 1.9) + uTime * vec2(.2, -.6)));
        float spark = smoothstep(.62, .7, vn(p * vec2(1.1, 2.4) + uTime * .5) * vn(p * vec2(1.7, 3.1) - uTime * .4)) * near * .5 * smoothstep(1.2, 3., depth);
        // Schaum
        float wob = (vn(p * .8 + uTime * .12) - .5) * .5;
        float band = sin((depth + wob) * 9. - uTime * 1.3);
        float foam = 1. - smoothstep(.12, .22, depth + wob * .5);
        foam = max(foam, smoothstep(.72, .9, band) * (1. - smoothstep(.35, 1.15, depth)) * .7);
        c = mix(c, vec3(1.), foam * .92);
        float alpha = mix(.62, .97, smoothstep(.0, 2.2, depth));
        gl_FragColor = vec4(c, max(alpha, foam));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // Das Spiegelbild ist schon fertig gemischt und kommt deshalb erst hier dazu
        gl_FragColor.rgb = mix(gl_FragColor.rgb, refl, shine * (1. - foam));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, sqrt(cGlint), clamp(glint + spark, 0., 1.) * .85 * (1. - foam));
        #include <fog_fragment>
      }`,
  });
  mat.uniforms.uRelief = { value: f.relief };
  Object.assign(mat.uniforms, {
    uTime: wind.time, uEvening: evenings, uMirror: reflection.map, uMirrorMatrix: reflection.matrix, uSun: { value: sunDisc },
    cShallow: { value: tone.shallow }, cMid: { value: tone.mid }, cDeep: { value: tone.deep }, cSky: { value: tone.waterSky }, cGlint: { value: tone.glint },
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), mat);
  mesh.position.y = 0;
  return mesh;
}
