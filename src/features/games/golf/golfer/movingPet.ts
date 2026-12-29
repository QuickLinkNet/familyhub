import * as THREE from 'three';
import { paint, soft } from '../world/soft';
import type { PetId } from './looks';
import { morphed } from './motion';
import { petGeometry } from './pets';
import type { PetPose } from './pets';

export type Feeling = 'calm' | 'joy' | 'sad';
const CALM: PetPose = { arms: -0.35, eyes: 1, mouth: 0, nod: 0, perk: 0.75, step: 0 };
/** Haltungen zum Überblenden: ruhig, froh, traurig, Schritt rechts, Schritt links. */
const POSES: PetPose[] = [CALM, { ...CALM, arms: 1, eyes: 0, mouth: 1, nod: -0.3, perk: 1 }, { ...CALM, arms: -1, eyes: 0.62, mouth: -1, nod: 0.9, perk: 0 }, { ...CALM, arms: 0, step: 1 }, { ...CALM, arms: 0, step: -1 }];
/** Größe in Metern: reicht den Figuren bis zur Hüfte. */
const SIZE = 0.92;

/** Rot-weißer Schwimmring für Ausflüge ins Wasser. */
function swimRing(): THREE.Mesh {
  const g = paint(new THREE.TorusGeometry(0.4, 0.13, 12, 32), '#ff5d6c'), { position: p, color } = g.attributes;
  for (let i = 0; i < p.count; i++) if (Math.floor((Math.atan2(p.getY(i), p.getX(i)) / Math.PI + 1) * 4) % 2) color.setXYZ(i, 1, 1, 1);
  const ring = new THREE.Mesh(g.rotateX(Math.PI / 2).translate(0, 0.34, 0), soft({ vertexColors: true, rim: 0.42, roughness: 0.72 }));
  ring.visible = false;
  return ring;
}

/** Ein lebendiges Tierchen: atmet, läuft, hüpft vor Freude oder lässt den Kopf hängen. Wo es steht, sagt der Aufrufer. */
export class MovingPet {
  readonly mesh: THREE.Mesh;
  feeling: Feeling = 'calm';
  walking = false;
  private readonly ring = swimRing();
  /** Der Drache flattert, statt zu stehen. */
  private readonly flying: boolean;
  private joy = 0;
  private sad = 0;
  constructor(pet: PetId) {
    this.flying = pet === 'drache';
    this.mesh = morphed(POSES.map((pose) => petGeometry(pet, pose)));
    this.mesh.add(this.ring);
  }
  set swimming(on: boolean) { this.ring.visible = on; }
  get swimming(): boolean { return this.ring.visible; }

  /** `y`: Höhe des Bodens unter ihm. */
  tick(t: number, dt: number, y: number): void {
    const { mesh, feeling, walking, swimming, flying } = this, soften = 1 - Math.exp(-dt * 11);
    this.joy += (Number(feeling === 'joy' && !walking) - this.joy) * soften;
    this.sad += (Number(feeling === 'sad' && !walking) - this.sad) * soften;
    const { joy, sad } = this, calm = 1 - Math.max(joy, sad), step = walking ? Math.sin(t * 15) : flying ? Math.sin(t * 13) * calm : 0;
    mesh.morphTargetInfluences!.splice(0, 5, 1 - joy - sad - Math.abs(step) * calm, joy, sad, Math.max(0, step) * calm, Math.max(0, -step) * calm);

    const jump = Math.abs(Math.sin(t * 6.2)), hover = flying ? (0.2 + 0.05 * Math.sin(t * 3)) * (1 - sad) : 0;
    const hop = hover + (walking ? Math.abs(step) * 0.09 : joy * jump * (swimming ? 0.1 : 0.42));
    // Beim Landen kurz in die Knie, beim Warten ruhig atmen
    const squash = joy * Math.max(0, 0.3 - jump) * 0.5 - 0.018 * Math.sin(t * 2.6);
    mesh.scale.set(SIZE * (1 + squash * 0.5), SIZE * (1 - squash), SIZE * (1 + squash * 0.5));
    mesh.position.y = hop + (swimming ? 0.06 * Math.sin(t * 2.4) - 0.3 : y);
    mesh.rotation.z = swimming ? 0.08 * Math.sin(t * 1.9) : walking ? step * 0.07 : 0;
  }
}
