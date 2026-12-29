import * as THREE from 'three';
import type { Stage } from '../world/stage';

/** Ein zweiter Blick mit derselben Engine: so entsteht die Karte ohne eigene Bilddatei. */
function shoot(stage: Stage, scene: THREE.Scene, camera: THREE.Camera, w: number, h: number): string {
  const { renderer } = stage, size = renderer.getSize(new THREE.Vector2()), ratio = renderer.getPixelRatio();
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.render(scene, camera);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
  renderer.setPixelRatio(ratio);
  renderer.setSize(size.x, size.y, false);
  return c.toDataURL('image/jpeg', 0.92);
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
  const url = shoot(stage, stage.scene, cam, 480, 720);
  hidden.forEach((o, i) => (o.visible = was[i]));
  fog.near = near; fog.far = far;
  return url;
}
