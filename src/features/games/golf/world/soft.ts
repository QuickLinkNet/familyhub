import * as THREE from 'three';
import { tone } from './mood';

/** Gemeinsamer weicher Spielzeug-Look: ein Material, ein Lichtsaum, keine Nachbearbeitung nötig. */
export interface SoftOptions { color?: string; vertexColors?: boolean; rim?: number; roughness?: number; side?: THREE.Side; sway?: number; leaf?: boolean; fade?: boolean; glow?: { value: number } }

export const wind = { time: { value: 0 }, dir: { value: new THREE.Vector2(1, 0) } };

export function soft(o: SoftOptions = {}): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    color: o.color ?? '#ffffff', vertexColors: o.vertexColors ?? false, roughness: o.roughness ?? 0.82, metalness: 0, side: o.side ?? THREE.FrontSide,
  });
  const rim = (o.rim ?? 0.35).toFixed(3);
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = wind.time;
    s.uniforms.uRim = { value: tone.rim };
    if (o.glow) s.uniforms.uGlow = o.glow;
    s.fragmentShader = `uniform vec3 uRim;${o.glow ? ' uniform float uGlow;' : ''}\n` + s.fragmentShader.replace('#include <opaque_fragment>', `
      float rimK = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);
      outgoingLight += (diffuseColor.rgb * 0.75 + uRim) * rimK * ${rim};${o.glow ? '\n      outgoingLight += diffuseColor.rgb * uGlow;' : ''}
      #include <opaque_fragment>`);
    // Steht etwas Schmales direkt vor der Kamera, löst es sich in ein feines Raster auf
    if (o.fade) s.fragmentShader = s.fragmentShader.replace('void main() {', `void main() {
      if (smoothstep(5.0, 8.0, length(vViewPosition)) < fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) + .004) discard;`);
    if (o.leaf) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    if (o.sway) {
      s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 rootPos = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        #else
          vec3 rootPos = vec3(0.0);
        #endif
        float swayK = ${o.sway.toFixed(3)} * max(position.y, 0.0) * max(position.y, 0.0) * 0.02;
        transformed.x += sin(uTime * 1.4 + rootPos.x * 0.15 + rootPos.z * 0.1) * swayK;
        transformed.z += cos(uTime * 1.1 + rootPos.z * 0.2) * swayK * 0.6;`);
    }
  };
  m.customProgramCacheKey = () => `soft-${rim}-${o.sway ?? 0}-${o.leaf ?? false}-${!!o.glow}-${!!o.fade}`;
  return m;
}

/**
 * Farbe direkt an die Form heften, damit viele Teile zu einem Zeichenaufruf verschmelzen.
 * `shared` behält gemeinsam genutzte Punkte: für bewegte Figuren braucht das nur ein Fünftel des Speichers.
 */
export function paint(g: THREE.BufferGeometry, bottom: string, top = bottom, axis: 'x' | 'y' | 'z' = 'y', shared = false): THREE.BufferGeometry {
  const geo = g.index && !shared ? g.toNonIndexed() : g;
  if (shared && !geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  geo.computeBoundingBox();
  const box = geo.boundingBox!, p = geo.attributes.position;
  const a = new THREE.Color(bottom), b = new THREE.Color(top), c = new THREE.Color();
  const lo = box.min[axis], span = box.max[axis] - lo || 1;
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const v = axis === 'x' ? p.getX(i) : axis === 'y' ? p.getY(i) : p.getZ(i);
    c.lerpColors(a, b, (v - lo) / span).toArray(out, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(out, 3));
  geo.deleteAttribute('uv');
  return geo;
}
