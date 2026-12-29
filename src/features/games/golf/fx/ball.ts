import * as THREE from 'three';
import { paint } from '../world/soft';

const RADIUS = 0.075;

/** Ball mit farbigem Streifen: so sieht man, dass er sich dreht und wem er gehört. */
export class Ball {
  readonly mesh = new THREE.Mesh(paint(new THREE.IcosahedronGeometry(RADIUS, 4), '#ffffff'), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }));
  /** Größe in Bildpunkten, damit man den Ball auch weit weg noch sieht. */
  size = 7;
  constructor(color = '#ff5d6c') { this.mesh.castShadow = true; this.color = color; }
  set color(color: string) {
    const { position: p, color: c } = this.mesh.geometry.attributes, tone = new THREE.Color(color);
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i)) < 0.013) c.setXYZ(i, tone.r, tone.g, tone.b);
    c.needsUpdate = true;
  }
  get at(): THREE.Vector3 { return this.mesh.position; }
  scale(camera: THREE.PerspectiveCamera): void {
    const seen = (this.at.distanceTo(camera.position) * Math.tan((camera.fov * Math.PI) / 360) * 2) / innerHeight;
    this.mesh.scale.setScalar(Math.max(1, (seen * this.size) / RADIUS));
  }
}
