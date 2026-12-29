import * as THREE from 'three';
import { Ball } from '../fx/ball';
import { Marker } from '../fx/marker';
import { Particles } from '../fx/particles';
import type { Burst } from '../fx/particles';
import { Ribbon } from '../fx/ribbon';
import type { Effect } from '../sound/effects';
import type { Sound } from '../sound/sound';
import { atTee, TEE } from '../model/course';
import type { Spot } from '../model/course';
import type { Glow } from '../golfer/wardrobe';
import type { Boost } from '../model/boost';
import type { Stage } from '../world/stage';
import { along, RATE } from '../model/flight';
import type { Bounce, Flight } from '../model/flight';
import { glowFor, Impact } from './impact';

type Touch = Bounce['ground'];
const DUST: Record<Touch, Burst> = { green: 'dust', fairway: 'grass', rough: 'grass', tee: 'grass', beach: 'sand', bunker: 'sand', water: 'water', tree: 'leaves', mover: 'star', ice: 'ice', back: 'dust' };
const THUD: Record<Touch, Effect> = { green: 'green', fairway: 'grass', rough: 'grass', tee: 'grass', beach: 'sand', bunker: 'sand', water: 'water', tree: 'leaves', mover: 'knock', ice: 'ice', back: 'green' };
/** Mehr Turbo, breiterer Schweif. */
const width = (boost: Boost) => (boost === 'super' ? 84 : boost ? 58 : 26);

/** Der Ball und alles, was an ihm hängt: Schweif, Schatten, Spritzer, Wellenring. */
export class BallView {
  readonly ball = new Ball();
  readonly particles = new Particles();
  readonly impact: Impact;
  private readonly trail = new Ribbon(56, { color: '#ffcf2e', core: '#ffffff', width: 26, taper: 'tail' });
  private readonly ripple: Marker;
  private readonly shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0c2a18', transparent: true, opacity: 0.35, depthWrite: false }));
  private readonly peg: THREE.Mesh;
  private bounce = 0;
  private readonly stage: Stage;
  private readonly sound: Sound;
  constructor(stage: Stage, sound: Sound) {
    this.stage = stage; this.sound = sound; this.impact = new Impact(stage, sound, this.particles);
    this.ripple = new Marker(stage.fields, '#ffffff', false);
    this.peg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.012, 0.12, 10), new THREE.MeshStandardMaterial({ color: '#ff5d6c' }));
    this.peg.position.set(TEE.x, stage.fields.height(TEE.x, TEE.z) + 0.05, TEE.z);
    stage.scene.add(this.peg, this.mesh, this.trail.mesh, this.ripple.mesh, this.shadow, this.particles.mesh);
  }
  get mesh(): THREE.Mesh { return this.ball.mesh; }
  get at(): THREE.Vector3 { return this.ball.at; }

  /** Ball hinlegen, am Abschlag auf das Tee. */
  lay({ x, z }: Spot): void {
    const start = atTee({ x, z });
    this.peg.visible = start;
    this.at.set(x, this.stage.fields.height(x, z) + (start ? 0.16 : 0.07), z); this.mesh.rotation.set(0.5, 0, 0.6);
    this.mesh.visible = true; this.shadow.visible = false; this.bounce = 0;
    this.trail.clear(); this.ripple.opacity = 0; this.impact.clear();
  }
  /** Schweif für diesen Schlag: Farbe der Person, bei einem Spezialschlag breit und lodernd. */
  dress(glow: Glow, boost: Boost): void {
    const { color, core } = glowFor(glow, boost);
    this.trail.dye(color, core, width(boost), boost ? 1 : 0);
  }
  /** Noch einmal von einer Stelle der Flugbahn an, für die Wiederholung. */
  rewind(f: Flight, s: number, boost: Boost): void {
    this.bounce = f.bounces.filter(({ at }) => at <= s * RATE).length;
    this.mesh.visible = true; this.ripple.opacity = 0;
    this.impact.plan(f, boost, s * RATE);
  }
  /** Ort zur Zeit. Liefert die Stelle auf der Flugbahn zurück. */
  follow(f: Flight, s: number, dt: number): number {
    const p = this.at, air = f.land / RATE, rolling = s >= air, k = along(f.path, s, p);
    p.y += 0.02;
    this.mesh.rotation.x -= dt * (rolling ? 9 : 16);
    this.sound.rush(rolling ? 0 : 0.35 + 0.65 * Math.abs(1 - (2 * s) / air));
    if (air > 0) {
      this.trail.sample(56, (i, out) => along(f.path, s - 1.15 * (1 - i), out));
      this.trail.opacity = rolling ? Math.max(0, 1 - (s - air) * 1.4) : 1;
    }
    const floor = Math.max(0, this.stage.fields.height(p.x, p.z)), high = p.y - floor;
    this.shadow.visible = true;
    this.shadow.position.set(p.x, floor + 0.09, p.z); this.shadow.scale.setScalar(this.mesh.scale.x * 0.075 * (1.1 + Math.min(2.5, high * 0.08)));
    this.impact.fly(f, k, p, dt);
    for (; this.bounce < f.bounces.length && f.bounces[this.bounce].at <= k; this.bounce++) this.touch(f.bounces[this.bounce]);
    return k;
  }
  private touch(b: Bounce): void {
    this.impact.touch(b, this.at);
    const p = this.at, force = Math.min(1.25, 0.35 + b.force / 22);
    this.sound.play(THUD[b.ground], Math.min(1, force), 0.94 + Math.random() * 0.12);
    if (force < 0.42 && b.ground !== 'water') return;
    this.particles.burst(DUST[b.ground], p, force, b.ground === 'green' ? 1.4 : 1.8);
    if (b.ground === 'water') { this.ripple.set(p.x, p.z, 5); this.ripple.opacity = 0.9; this.mesh.visible = this.shadow.visible = false; }
  }
  /** Nach dem Ausrollen: Ring um die Lage, oder der Ball fällt ins Loch. */
  rest(f: Flight, since: number): void {
    const p = this.at, wet = f.rest.ground === 'water';
    this.trail.opacity = 0;
    this.ripple.opacity = Math.max(0, 0.9 - since * 0.7);
    if (f.holed) this.sink(f, since);
    if (since < 1.4) this.ripple.set(p.x, p.z, wet ? 5 + since * 4 : f.holed ? 0.4 + since * 1.6 : 1 + since * 1.4);
  }
  /** Der Ball fällt ins Loch. */
  sink(f: Flight, since: number): void { this.trail.opacity = 0; this.shadow.visible = false; this.at.y = f.rest.y - Math.min(0.5, since * since * 9); this.mesh.visible = since < 0.25; }
  /** `still`: Der Ball liegt, Spuren verblassen. */
  tick(dt: number, camera: THREE.PerspectiveCamera, still: boolean): void {
    this.particles.tick(dt); this.impact.tick(dt, camera, still);
    this.trail.face(camera, innerHeight);
    this.ball.scale(camera);
  }
  /** Alles einmal sichtbar machen, damit beim ersten Schlag nichts nachgeladen wird. */
  warm(draw: () => void): void {
    this.trail.setPath([[0, 9, -20], [1, 9, -20], [2, 9, -20]]); this.ripple.set(TEE.x, TEE.z - 20, 5); this.particles.burst('star', { x: 0, y: -40, z: 0 }, 0.2);
    draw();
    this.trail.clear(); this.ripple.opacity = 0;
  }
}
