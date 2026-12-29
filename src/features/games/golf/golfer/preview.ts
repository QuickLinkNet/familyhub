import * as THREE from 'three';
import { buildFigure, POSES } from './figure';
import type { Look } from './looks';
import type { Glow } from './wardrobe';

export interface Preview { wear: (look: Look, glow: Glow) => void; dispose: () => void }
const TAIL = 18;

/** Kleine Drehbühne für die Umkleide: die Figur dreht sich, um sie kreist der Ball mit seinem Schweif. Ziehen dreht von Hand. */
export function openPreview(host: HTMLElement): Preview {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.toneMapping = THREE.NeutralToneMapping;
  host.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.1, 30), sun = new THREE.DirectionalLight('#fff0cf', 2.6), turntable = new THREE.Group();
  sun.position.set(-2, 3.4, 4);
  scene.add(sun, new THREE.HemisphereLight('#bfe3ff', '#e2d9ae', 1.7), turntable);
  camera.position.set(0, 1.55, 6.1); camera.lookAt(0, 1.04, 0);

  const tail = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial(), TAIL);
  scene.add(tail);
  const at = new THREE.Object3D(), color = new THREE.Color(), [outer, core] = [new THREE.Color(), new THREE.Color()];
  let figure: THREE.Mesh | null = null, spin = 0.35, id = 0, last = performance.now(), held = false;
  const drop = () => { if (!figure) return; turntable.remove(figure); figure.geometry.dispose(); (figure.material as THREE.Material).dispose(); };

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  });
  resize.observe(host);
  const off = new AbortController(), { signal } = off;
  host.addEventListener('pointerdown', (e) => { held = true; host.setPointerCapture(e.pointerId); }, { signal });
  host.addEventListener('pointermove', (e) => { if (held) spin += e.movementX * 0.012; }, { signal });
  for (const end of ['pointerup', 'pointercancel'] as const) host.addEventListener(end, () => { held = false; }, { signal });

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loop = (now: number) => {
    id = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000;
    last = now;
    if (!held && !calm) spin += dt * 0.5;
    turntable.rotation.y = spin;
    for (let i = 0; i < TAIL; i++) {
      const a = (calm ? 1.2 : t * 1.5) - i * 0.075, k = i / TAIL;
      at.position.set(Math.sin(a) * 0.95, 1.02 + Math.sin(a * 0.9) * 0.42, Math.cos(a) * 0.95);
      at.scale.setScalar(i ? 0.075 * (1 - k) : 0.085); at.updateMatrix(); tail.setMatrixAt(i, at.matrix);
      tail.setColorAt(i, i ? color.lerpColors(core, outer, Math.min(1, k * 1.8)) : color.set('#ffffff'));
    }
    tail.instanceMatrix.needsUpdate = true; tail.instanceColor!.needsUpdate = true;
    renderer.render(scene, camera);
  };
  id = requestAnimationFrame(loop);
  return {
    wear: (look, glow) => { drop(); figure = buildFigure(look, POSES.lean()); figure.castShadow = figure.receiveShadow = false; turntable.add(figure); outer.set(glow.color); core.set(glow.core); },
    dispose: () => {
      cancelAnimationFrame(id); off.abort(); resize.disconnect(); drop();
      tail.geometry.dispose(); (tail.material as THREE.Material).dispose(); tail.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    },
  };
}
