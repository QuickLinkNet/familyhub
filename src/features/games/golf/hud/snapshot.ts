import * as THREE from 'three';
import { buildFigure, POSES } from '../golfer/figure';
import type { Look } from '../golfer/looks';
import { sunLight } from '../world/mood';
import type { Stage } from '../world/stage';

/** Ein zweiter Blick mit derselben Engine: so entstehen Karte und Figurenbild ohne eigene Bilddatei. */
function shoot(stage: Stage, scene: THREE.Scene, camera: THREE.Camera, w: number, h: number): HTMLCanvasElement {
  const { renderer } = stage, size = renderer.getSize(new THREE.Vector2()), ratio = renderer.getPixelRatio();
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.render(scene, camera);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
  renderer.setPixelRatio(ratio);
  renderer.setSize(size.x, size.y, false);
  return c;
}

export function mapPicture(stage: Stage, hidden: THREE.Object3D[]): string {
  const { x0, x1, z0, z1 } = stage.fields.hole.map, w = (x1 - x0) / 2, h = (z0 - z1) / 2;
  const cam = new THREE.OrthographicCamera(-w, w, h, -h, 1, 400);
  cam.position.set((x0 + x1) / 2, 44, (z0 + z1) / 2);
  cam.up.set(0, 0, -1);
  cam.lookAt(cam.position.x, 0, cam.position.z);
  const was = hidden.map((o) => o.visible), fog = stage.scene.fog as THREE.Fog;
  hidden.forEach((o) => (o.visible = false));
  // Nebel nur wegschieben statt abschalten: sonst baut die Grafikkarte alle Programme doppelt
  const [near, far] = [fog.near, fog.far];
  fog.near = 1e6; fog.far = 2e6;
  const url = shoot(stage, stage.scene, cam, 480, 720).toDataURL('image/jpeg', 0.92);
  hidden.forEach((o, i) => (o.visible = was[i]));
  fog.near = near; fog.far = far;
  return url;
}

/** Ebene, auf der beim Knipsen nur die Figur und das Licht liegen. */
const STUDIO = 9;
/**
 * Die Figur in Siegerpose, freigestellt. Einmal vor Schwarz und einmal vor Weiß geknipst: aus dem Unterschied ergibt sich,
 * wie durchsichtig jeder Bildpunkt ist.
 */
export function heroPicture(stage: Stage, look: Look, w = 520, h = 600): HTMLCanvasElement {
  const { scene, renderer } = stage, figure = buildFigure({ ...look, size: 1 }, POSES.hero()), cam = new THREE.PerspectiveCamera(31, w / h, 0.1, 50), turn = Math.atan2(sunLight.x, sunLight.z) - 0.5;
  const lamps: THREE.Object3D[] = [], was = renderer.getClearColor(new THREE.Color()).clone();
  // Hoch über der Insel, weit weg von allen Schatten
  figure.position.y = 600; figure.rotation.y = turn; figure.castShadow = false;
  cam.position.set(1, 0.95, 3.5).applyAxisAngle(figure.up, turn).add(figure.position);
  cam.lookAt(figure.position.x, 601.42, figure.position.z);
  scene.add(figure);
  scene.traverse((o) => { if ((o as THREE.Light).isLight) { o.layers.enable(STUDIO); lamps.push(o); } });
  figure.layers.set(STUDIO); cam.layers.set(STUDIO);
  const [dark, bright] = ['#000000', '#ffffff'].map((color) => { renderer.setClearColor(color); return shoot(stage, scene, cam, w, h); });
  renderer.setClearColor(was);
  for (const lamp of lamps) lamp.layers.disable(STUDIO);
  scene.remove(figure); figure.geometry.dispose(); (figure.material as THREE.Material).dispose();
  const pen = dark.getContext('2d')!, image = pen.getImageData(0, 0, w, h), { data } = image, light = bright.getContext('2d')!.getImageData(0, 0, w, h).data;
  for (let i = 0; i < data.length; i += 4) {
    const seen = 255 - Math.max(0, light[i + 1] - data[i + 1]);
    for (let n = 0; n < 3; n++) data[i + n] = seen ? Math.min(255, (data[i + n] * 255) / seen) : 0;
    data[i + 3] = seen;
  }
  pen.putImageData(image, 0, 0);
  return dark;
}
