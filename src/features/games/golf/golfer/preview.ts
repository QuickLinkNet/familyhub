import * as THREE from 'three';
import { buildFigure, POSES } from './figure';
import { Golfer } from './golfer';
import type { Look, PetId } from './looks';
import { MovingPet } from './movingPet';
import type { Glow } from './wardrobe';

/** Was zu sehen ist: die Figur von allen Seiten, ihr Schwung, ihre Siegerpose oder ihr Tierchen, das sich freut. */
export type Act = 'stand' | 'swing' | 'joy' | 'pet';
export interface Costume { look: Look; glow: Glow; pet: PetId }
export interface Preview { wear: (costume: Costume, act: Act) => void; dispose: () => void }
const TAIL = 18;
/** Alle so viele Sekunden beginnt der Schwung von vorn, mit einer kurzen Pause davor und danach. */
const CYCLE = 3.2;

/** Figur auf der Drehbühne: gebaut wird nur, was gerade zu sehen ist. */
function castOf(look: Look, act: Act): { meshes: THREE.Mesh[]; tick: (t: number) => void } {
  if (act === 'stand' || act === 'pet') return { meshes: [buildFigure(look, POSES.lean())], tick: () => {} };
  const golfer = new Golfer(look, act === 'swing' ? ['swing'] : ['putt', 'joy']), start = performance.now() / 1000;
  golfer.ready(act === 'joy');
  return { meshes: golfer.meshes, tick: (t) => { const s = t - start; if (act === 'joy') golfer.win(s); else golfer.swing(Math.max(0, (s % CYCLE) - 0.4)); } };
}

/** Kleine Drehbühne für die Umkleide: Figur und Tierchen drehen sich, um sie kreist der Ball mit seinem Schweif. Ziehen dreht von Hand. */
export function openPreview(host: HTMLElement): Preview {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.toneMapping = THREE.NeutralToneMapping;
  host.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.1, 30), sun = new THREE.DirectionalLight('#fff0cf', 2.6), turntable = new THREE.Group();
  sun.position.set(-2, 3.4, 4);
  scene.add(sun, new THREE.HemisphereLight('#bfe3ff', '#e2d9ae', 1.7), turntable);
  camera.position.set(0.14, 1.75, 9.2); camera.lookAt(0.14, 1.24, 0);

  const tail = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial(), TAIL);
  scene.add(tail);
  const at = new THREE.Object3D(), color = new THREE.Color(), [outer, core] = [new THREE.Color(), new THREE.Color()];
  let cast: ReturnType<typeof castOf> | null = null, pal: { id: PetId; pet: MovingPet } | null = null, spin = -0.5, id = 0, last = performance.now(), held = false, show: Act = 'stand';
  const drop = (...meshes: THREE.Object3D[]) => { for (const o of meshes) { turntable.remove(o); o.traverse((m) => { const { geometry, material } = m as THREE.Mesh; geometry?.dispose(); (material as THREE.Material | undefined)?.dispose(); }); } };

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
    // Kleidung dreht sich einmal rundherum. Wer etwas vorführt, bleibt nach vorn gewandt und wiegt sich nur.
    if (!held && show !== 'stand') { const off = (calm ? 0 : Math.sin(t * 0.7) * 0.35) - 0.2 - spin; spin += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 3)); }
    else if (!held && !calm) spin += dt * 0.4;
    turntable.rotation.y = spin;
    cast?.tick(t);
    pal?.pet.tick(t, dt, 0);
    for (let i = 0; i < TAIL && tail.visible; i++) {
      const a = (calm ? 1.2 : t * 1.5) - i * 0.075, k = i / TAIL;
      at.position.set(Math.sin(a) * 0.95, 1.02 + Math.sin(a * 0.9) * 0.42, Math.cos(a) * 0.95);
      at.scale.setScalar(i ? 0.075 * (1 - k) : 0.085); at.updateMatrix(); tail.setMatrixAt(i, at.matrix);
      tail.setColorAt(i, i ? color.lerpColors(core, outer, Math.min(1, k * 1.8)) : color.set('#ffffff'));
    }
    tail.instanceMatrix.needsUpdate = true; if (tail.instanceColor) tail.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  };
  id = requestAnimationFrame(loop);
  return {
    wear: ({ look, glow, pet }, act) => {
      if (cast) drop(...cast.meshes);
      cast = castOf(look, act); show = act;
      turntable.add(...cast.meshes);
      outer.set(glow.color); core.set(glow.core); tail.visible = act === 'stand';
      if (pal?.id !== pet) {
        if (pal) drop(pal.pet.mesh);
        pal = { id: pet, pet: new MovingPet(pet) };
        turntable.add(pal.pet.mesh);
      }
      // Wer schwingt oder tanzt, braucht Platz
      if (act === 'swing' || act === 'joy') pal.pet.mesh.position.set(1.12, 0, -0.35); else pal.pet.mesh.position.set(0.86, 0, 0.6);
      pal.pet.feeling = act === 'joy' || act === 'pet' ? 'joy' : 'calm';
    },
    dispose: () => {
      cancelAnimationFrame(id); off.abort(); resize.disconnect(); drop(...cast?.meshes ?? [], ...pal ? [pal.pet.mesh] : []);
      tail.geometry.dispose(); (tail.material as THREE.Material).dispose(); tail.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    },
  };
}
