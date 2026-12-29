import * as THREE from 'three';
import type { Aiming } from '../model/aiming';
import type { Bag } from '../play/bag';
import { DEGREES } from '../play/meter';
import type { Sound } from '../sound/sound';
import type { Stage } from '../world/stage';
import type { Hud } from './hud';
import type { Boost } from '../model/boost';
import { Extras } from './extras';
import { bow, onBar } from './markup';

/** Strahl vom Finger auf das Gelände. */
function groundUnder(stage: Stage, clientX: number, clientY: number): { x: number; z: number } | null {
  const box = stage.renderer.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2), stage.camera);
  const p = ray.ray.origin.clone(), d = ray.ray.direction;
  for (let i = 0; i < 700; i++) {
    p.addScaledVector(d, 0.25 + i * 0.0022);
    if (p.y < Math.max(0, stage.fields.height(p.x, p.z))) return { x: p.x, z: p.z };
  }
  return null;
}

export interface Hands {
  /** Der Schlag, der gerade eingestellt wird. */
  aiming: () => Aiming;
  /** Darf gerade eingestellt werden? */
  free: () => boolean;
  hit: () => void; boost: (boost: Boost) => void;
  /** Antippen der Bahn, während der Ball ruht. */
  skip: () => void;
}

/** Verbindet Finger, Maus und Tasten mit dem Schlag. Zeigt immer nur, was im Schlag steht. */
export class Controls {
  private readonly stage: Stage;
  private readonly hud: Hud;
  private readonly sound: Sound;
  private readonly hands: Hands;
  private readonly extras: Extras;
  private readonly off = new AbortController();
  constructor(stage: Stage, hud: Hud, sound: Sound, bag: Bag, hands: Hands) {
    this.stage = stage; this.hud = hud; this.sound = sound; this.hands = hands;
    const { signal } = this.off, canvas = stage.renderer.domElement, track = hud.$('powerTrack'), ball = hud.$('spinPad', 'i');
    this.drag(canvas, (e) => {
      const g = groundUnder(stage, e.clientX, e.clientY), { from, mode } = this.state;
      if (g && Math.hypot(g.x - from.x, g.z - from.z) > (mode === 'putt' ? 0.8 : 3)) this.state.aimAt(g.x, g.z);
    });
    canvas.addEventListener('pointerdown', hands.skip, { signal });
    this.drag(hud.$('power'), (e) => {
      const b = track.getBoundingClientRect(), { min, max } = this.state.power;
      this.state.setPower(min + (1 - (e.clientY - b.top) / b.height) * (max - min));
    });
    this.drag(ball, (e) => {
      const b = ball.getBoundingClientRect();
      let x = ((e.clientX - b.left) / b.width) * 2 - 1, y = 1 - ((e.clientY - b.top) / b.height) * 2;
      const r = Math.hypot(x, y) / 0.8;
      if (r > 1) { x /= r; y /= r; }
      if (Math.hypot(x, y) < 0.12) x = y = 0;
      this.state.setSpin(y / 0.8, x / 0.8);
    });
    hud.$('club').addEventListener('click', () => { if (hands.free() && this.state.mode === 'shot') { this.state.nextClub(); sound.play('pop', 0.6); } }, { signal });
    this.extras = new Extras(hud, sound, bag, () => this.state, hands.free, hands.boost, signal);
    hud.$('hit').addEventListener('click', () => { this.extras.close(); hands.hit(); }, { signal });
    window.addEventListener('keydown', (e) => this.key(e), { signal });
  }
  dispose(): void { this.off.abort(); }
  private get state(): Aiming { return this.hands.aiming(); }

  private drag(el: HTMLElement, move: (e: PointerEvent) => void): void {
    let last: PointerEvent | null = null, queued = false, notch = 0, quiet = 0;
    const run = () => {
      queued = false;
      if (!last || !this.hands.free()) return;
      move(last);
      // Feines Ticken wie bei einem Drehrad, höher bei mehr Kraft
      const { power } = this.state.shot, now = Math.round(power * 50);
      if (now !== notch && last.timeStamp - quiet > 45) { this.sound.play('tick', 0.35, 0.7 + power * 0.7); quiet = last.timeStamp; }
      notch = now;
    };
    const on = (e: PointerEvent) => { last = e; if (!queued) { queued = true; requestAnimationFrame(run); } };
    el.addEventListener('pointerdown', (e) => {
      if (!this.hands.free()) return;
      if (el === this.stage.renderer.domElement) this.extras.close();
      el.setPointerCapture(e.pointerId); on(e); e.preventDefault();
      const stop = () => el.removeEventListener('pointermove', on);
      el.addEventListener('pointermove', on);
      el.addEventListener('pointerup', stop, { once: true }); el.addEventListener('pointercancel', stop, { once: true });
    }, { signal: this.off.signal });
  }
  private key(e: KeyboardEvent): void {
    // Beim Profi-Schwung zählt die Leertaste auch mitten im Schwung
    if (e.key === ' ' && !e.repeat) { e.preventDefault(); this.hands.hit(); return; }
    if (!this.hands.free()) return;
    const s = this.state, map: Record<string, () => void> = {
      ArrowUp: () => s.setPower(s.shot.power + 0.01), ArrowDown: () => s.setPower(s.shot.power - 0.01),
      ArrowLeft: () => s.turn(-0.008), ArrowRight: () => s.turn(0.008),
      Tab: () => { s.nextClub(); this.sound.play('pop', 0.6); },
    };
    if (map[e.key]) { e.preventDefault(); map[e.key](); }
  }

  show(): void {
    const { state, hud } = this, { shot, spin, flight, label, power } = state, { good, perfect } = state.risk, percent = Math.round(shot.power * 100), knob = hud.$('powerKnob');
    hud.$('powerFill').style.height = knob.style.bottom = `${((shot.power - power.min) / (power.max - power.min)) * 100}%`;
    knob.textContent = `${percent}`;
    hud.$('power').setAttribute('aria-valuenow', `${percent}`);
    hud.$('club', 'b').textContent = label.name;
    hud.$('club', 'em').textContent = label.reach;
    for (const u of [hud.$('spin', 'u'), hud.$('spinPad', 'u')]) { u.style.left = `${50 + spin.side * 40}%`; u.style.top = `${50 - spin.top * 40}%`; }
    const words = [spin.top > 0.2 ? 'läuft weiter' : spin.top < -0.2 ? 'stoppt' : '', Math.abs(spin.side) > 0.2 ? 'Kurve' : ''].filter(Boolean);
    hud.$('spin', 'em').textContent = words.join(', ') || 'gerade';
    hud.$('bowGood').setAttribute('d', bow(250, -good, good)); hud.$('bowPerfect').setAttribute('d', bow(250, -perfect, perfect));
    for (const [name, half] of [['barGood', good], ['barPerfect', perfect]] as const) { const { style } = hud.$(name); style.left = onBar(-half / DEGREES); style.right = `calc(100% - ${onBar(half / DEGREES)})`; }
    hud.$('mapDirect').setAttribute('points', hud.chart.line(flight.path.slice(0, flight.land + 1))); hud.$('mapRoll').setAttribute('points', hud.chart.line(flight.path.slice(flight.land)));
    this.extras.show();
  }
}
