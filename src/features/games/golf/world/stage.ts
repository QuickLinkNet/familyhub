import * as THREE from 'three';
import { buildAmbient } from '../fx/ambient';
import type { Trunk } from '../model/forest';
import type { Fields } from './fields';
import { Lawn } from './lawn';
import type { Spot } from '../model/course';
import { Mirror, mirrored, onlyMirrored } from './mirror';
import { Movers } from './movers';
import { DayClock, power, sunLight, tone } from './mood';
import { buildLights } from './lights';
import { buildProps } from './props';
import { buildPlants } from './scatter';
import { buildClouds, buildFarIslands, buildSky } from './sky';
import { wind } from './soft';
import { ShadowCache } from './shadowCache';
import { buildTerrain } from './terrain';
import { buildWater } from './water';

export interface Stage {
  renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; fields: Fields; clouds: THREE.Object3D; pin: THREE.Object3D; lawn: Lawn; grid: { value: number }; trees: Trunk[];
  /** Windmühlenflügel und Ballons, an denen Bälle abprallen. */
  movers: Movers;
  /** Alles einmal zeichnen, auch Verstecktes: danach muss im Spiel nichts mehr nachgeladen werden. */
  warm: () => void;
  /** Tageszeit: `go(true)` lässt die Sonne untergehen. */
  clock: DayClock;
  look: (from: THREE.Vector3Like, to: THREE.Vector3Like, fov?: number) => void;
  tick: (t: number) => void; render: () => void;
  /** Wartet, bis alle Grafikprogramme gebaut sind. */
  ready: () => Promise<unknown>;
  setRatio: (ratio: number) => void;
  /** Nach einem Sprung der Tageszeit Licht und Schatten nachziehen. */
  daylight: () => void;
  /** Schatten der Insel festhalten; ab dann werfen nur noch diese Figuren neue Schatten. */
  settle: (moving: THREE.Object3D[], center: THREE.Vector3, radius: number) => void;
  /** Umzug an einen neuen Ort: Rasen, Baumdetails und Schattenfeld kommen mit. */
  moveTo: (ball: Spot, camera: Spot, center: THREE.Vector3, radius: number) => void;
  /** Unterwegs steht jemand woanders: dort werden Schatten ab jetzt aufgefrischt. */
  shadeAt: (center: THREE.Vector3, radius: number) => void;
  /** Schatten nur neu rechnen, solange sich am Abschlag etwas bewegt. */
  shadows: (moving: boolean) => void;
  /** Alles zurückgeben, was die Grafikkarte hält. */
  dispose: () => void;
}

export type Quality = 'voll' | 'tablet';

export function buildStage(canvas: HTMLCanvasElement, quality: Quality, fields: Fields): Stage {
  const light = quality === 'tablet';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(light ? Math.min(window.devicePixelRatio || 1, 1.5) : 1.5);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  const fog = scene.fog = new THREE.Fog('#fff', 130, 2300);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 5000);

  const sun = new THREE.DirectionalLight(), ambient = new THREE.HemisphereLight();
  const daylight = () => {
    sun.position.copy(sunLight).multiplyScalar(260).add(sun.target.position);
    sun.color.copy(tone.sun); sun.intensity = power.sun; sun.shadow.normalBias = power.bias;
    ambient.color.copy(tone.ambientSky); ambient.groundColor.copy(tone.ambientGround); ambient.intensity = power.ambient;
    fog.color.copy(tone.haze);
  };
  // Das Schattenfeld reicht vom Abschlag bis hinter das Grün
  const { z0, z1 } = fields.hole.map, half = (z0 - z1) / 2;
  sun.target.position.set(0, 0, (z0 + z1) / 2 - 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(light ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 20, far: 385 + half });
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 2.2;
  daylight();
  scene.add(sun, sun.target, ambient);

  const terrain = buildTerrain(fields, light ? 200 : 340);
  const props = buildProps(fields), movers = new Movers(fields);
  const plants = buildPlants(fields, light), lawn = new Lawn(fields, light);
  const sky = buildSky(), clouds = buildClouds(), far = buildFarIslands(), lights = buildLights(fields, props.glows, props.tower);
  scene.add(sky, clouds, far, terrain.mesh, buildWater(fields), plants.group, plants.copy, lights.group, lawn.group, buildAmbient(light), props.group, movers.group);

  mirrored(sky, clouds, far, terrain.mesh, props.group, movers.group, sun, ambient, ...lights.mirrored);
  onlyMirrored(plants.copy);
  const mirror = new Mirror(light ? 512 : 960), cache = new ShadowCache(renderer, scene, sun), clock = new DayClock();
  let time = 0, shifting = false;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    mirror.shape(w / h);
  };
  resize();
  window.addEventListener('resize', resize);
  return {
    clock, renderer, scene, camera, fields, clouds, pin: props.pin, lawn, grid: terrain.grid, movers, trees: [...plants.trees, ...lights.posts, ...movers.trunks],
    look: (from, to, fov = 42) => {
      camera.position.copy(from as THREE.Vector3); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(to.x, to.y, to.z); camera.updateMatrixWorld();
      sky.position.copy(camera.position);
    },
    tick: (t) => {
      const dt = Math.min(0.05, Math.max(0, t - time)); time = t;
      wind.time.value = t; props.tick(t); lights.tick(t);
      const moved = clock.tick(dt);
      if (moved) { if (!shifting) cache.thaw(); shifting = true; daylight(); }
      else if (shifting) { shifting = false; cache.refreeze(); }
    },
    warm: () => {
      const was: [THREE.Object3D, boolean, boolean][] = [];
      scene.traverse((o) => { was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
      renderer.shadowMap.needsUpdate = true;
      mirror.render(renderer, scene, camera); renderer.render(scene, camera);
      for (const [o, visible, culled] of was) { o.visible = visible; o.frustumCulled = culled; }
    },
    ready: () => renderer.compileAsync(scene, camera),
    daylight: () => { daylight(); cache.refreeze(); },
    render: () => { mirror.render(renderer, scene, camera); renderer.render(scene, camera); },
    setRatio: (ratio) => { renderer.setPixelRatio(ratio); resize(); },
    settle: (moving, center, radius) => cache.bake(moving, center, radius, () => renderer.render(scene, camera)),
    moveTo: (ball, camera, center, radius) => { plants.detail(ball.x, ball.z); plants.clearView(camera, ball); lawn.show(); cache.move(center, radius); },
    shadeAt: (center, radius) => cache.move(center, radius),
    shadows: (moving) => { renderer.shadowMap.needsUpdate = moving || shifting; },
    dispose: () => {
      window.removeEventListener('resize', resize);
      scene.traverse((o) => {
        const { geometry, material } = o as THREE.Mesh;
        geometry?.dispose();
        for (const m of [material ?? []].flat()) m.dispose();
      });
      fields.shape.dispose(); fields.relief.dispose(); mirror.dispose(); cache.thaw(); sun.dispose();
      renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
