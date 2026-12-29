import * as THREE from 'three';
import { tone } from './mood';

/** Nur was auf dieser Ebene liegt, taucht im Wasser auf. Figuren und Gras fehlen dort bewusst. */
const MIRRORED = 1;
export function mirrored(...objects: THREE.Object3D[]): void { for (const o of objects) o.traverse((c) => c.layers.enable(MIRRORED)); }
export function onlyMirrored(o: THREE.Object3D): void { o.traverse((c) => c.layers.set(MIRRORED)); }

/** Gemeinsam mit dem Wasser: Spiegelbild und die Matrix, die es auf die Fläche legt. */
export const reflection = { map: { value: null as THREE.Texture | null }, matrix: { value: new THREE.Matrix4() }, on: { value: 1 } };

/** Zeichnet die Insel von unterhalb der Wasserlinie in ein kleines Bild. Wellen verzerren es später ohnehin. */
export class Mirror {
  private readonly target: THREE.WebGLRenderTarget;
  private readonly eye = new THREE.PerspectiveCamera();
  private readonly clip = new THREE.Vector4();
  private readonly blank = new THREE.Color();
  private readonly width: number;
  constructor(width: number) {
    this.width = width;
    this.target = new THREE.WebGLRenderTarget(width, Math.round(width * 0.5625), { colorSpace: THREE.SRGBColorSpace })
    // Gleiche Farbausgabe wie auf dem Bildschirm: so nutzt three dieselben Programme und schaltet nicht jedes Material zweimal pro Bild um
    ;(this.target as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true;
    reflection.map.value = this.target.texture;
    this.eye.layers.set(MIRRORED);
  }
  dispose(): void { this.target.dispose(); reflection.map.value = null; }
  shape(aspect: number): void { this.target.setSize(...(aspect > 1 ? [this.width, Math.round(this.width / aspect)] : [Math.round(this.width * aspect * 1.2), Math.round(this.width * 1.2)]) as [number, number]); }

  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    const { eye, clip } = this, m = camera.matrixWorld.elements;
    // Kamera an der Wasserfläche y = 0 spiegeln
    eye.position.set(m[12], -m[13], m[14]);
    eye.up.set(-m[4], m[5], -m[6]);
    eye.lookAt(m[12] - m[8], -m[13] + m[9], m[14] - m[10]);
    eye.near = camera.near; eye.far = camera.far;
    eye.updateMatrixWorld();
    eye.projectionMatrix.copy(camera.projectionMatrix);
    reflection.matrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    // Alles unter Wasser an der Oberfläche abschneiden
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.05).applyMatrix4(eye.matrixWorldInverse), p = eye.projectionMatrix.elements;
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const q = new THREE.Vector4((Math.sign(clip.x) + p[8]) / p[0], (Math.sign(clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    clip.multiplyScalar(2 / clip.dot(q));
    p[2] = clip.x; p[6] = clip.y; p[10] = clip.z + 1 - 0.003; p[14] = clip.w;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();

    const before = renderer.getRenderTarget(), shadows = renderer.shadowMap.needsUpdate, alpha = renderer.getClearAlpha();
    // Unter dem Horizont ist das Spiegelbild leer. In Himmelsfarbe fällt das nicht auf, wenn Wellen dorthin greifen
    renderer.getClearColor(this.blank); renderer.setClearColor(tone.skyLow, 1);
    renderer.shadowMap.needsUpdate = false;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(scene, eye);
    renderer.setRenderTarget(before);
    renderer.setClearColor(this.blank, alpha);
    renderer.shadowMap.needsUpdate = shadows;
  }
}
