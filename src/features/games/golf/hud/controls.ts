import type { Aiming } from '../model/aiming';
import { SLIP, steer, STEP } from '../model/steer';
import type { Bag } from '../play/bag';
import { DEGREES } from '../play/meter';
import type { Sound } from '../sound/sound';
import type { Stage } from '../world/stage';
import type { Hud } from './hud';
import type { Boost } from '../model/boost';
import { Extras } from './extras';
import { bow, onBar } from './markup';

export interface Hands {
  /** Der Schlag, der gerade eingestellt wird. */
  aiming: () => Aiming;
  /** Darf gerade eingestellt werden? */
  free: () => boolean;
  hit: () => void; boost: (boost: Boost) => void;
  /** Auf die Bahn getippt, statt zu wischen. */
  tapped: () => void;
  /** Antippen der Bahn, während der Ball ruht. */
  skip: () => void;
}

/**
 * Verbindet Finger, Maus und Tasten mit dem Schlag. Zeigt immer nur, was im Schlag steht.
 * Richtung und Stärke sind getrennt: Wischen auf der Bahn dreht nur, Balken und Schläger ändern nur die Stärke.
 */
export class Controls {
  private readonly hud: Hud;
  private readonly sound: Sound;
  private readonly hands: Hands;
  private readonly extras: Extras;
  private readonly off = new AbortController();
  constructor(stage: Stage, hud: Hud, sound: Sound, bag: Bag, hands: Hands) {
    this.hud = hud; this.sound = sound; this.hands = hands;
    const { signal } = this.off, canvas = stage.renderer.domElement, track = hud.$('powerTrack'), ball = hud.$('spinPad', 'i');
    let start = 0, swiping = false, closing = false, grip = 0;
    canvas.addEventListener('pointerdown', () => { swiping = false; closing = this.extras.close(); hands.skip(); }, { signal });
    this.drag(canvas, ({ clientX, timeStamp }, before) => {
      if (!before) { start = clientX; return; }
      swiping ||= Math.abs(clientX - start) > SLIP;
      if (swiping) this.state.turn(steer(clientX - before.clientX, timeStamp - before.timeStamp, this.state.mode));
    });
    canvas.addEventListener('click', () => { if (hands.free() && !swiping && !closing) hands.tapped(); }, { signal });
    // Wer den Regler anfasst, verstellt ihn noch nicht. Daneben gegriffen springt er zum Finger
    this.drag(hud.$('power'), ({ clientY }, before) => {
      const { top, height } = track.getBoundingClientRect(), { power: { min, max }, shot } = this.state, at = top + (1 - (shot.power - min) / (max - min)) * height;
      if (!before) grip = Math.abs(clientY - at) < hud.$('powerKnob').offsetHeight / 2 ? clientY - at : 0;
      this.state.setPower(min + (1 - (clientY - grip - top) / height) * (max - min));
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

  /** `before`: die Stelle davor, beim Anfassen noch keine. Es zählt immer nur ein Finger. */
  private drag(el: HTMLElement, move: (e: PointerEvent, before: PointerEvent | null) => void): void {
    const { signal } = this.off;
    let last: PointerEvent | null = null, before: PointerEvent | null = null, finger = -1, queued = false, notch = '', quiet = 0;
    const run = () => {
      if (!queued || !last) return;
      queued = false;
      if (!this.hands.free()) { finger = -1; return; }
      move(last, before); before = last;
      // Feines Ticken wie bei einem Drehrad, höher bei mehr Kraft
      const { power, aim } = this.state.shot, now = `${Math.round(power * 50)} ${Math.round(aim * 50)}`;
      if (now !== notch && last.timeStamp - quiet > 45) { this.sound.play('tick', 0.35, 0.7 + power * 0.7); quiet = last.timeStamp; }
      notch = now;
    };
    const on = (e: PointerEvent) => { if (e.pointerId !== finger) return; last = e; if (!queued) { queued = true; requestAnimationFrame(run); } };
    // Ein kurzer Wisch passt zwischen zwei Bilder: beim Loslassen noch mitnehmen
    const stop = (e: PointerEvent) => { if (e.pointerId === finger) { run(); finger = -1; } };
    el.addEventListener('pointerdown', (e) => {
      if (!this.hands.free()) return;
      finger = e.pointerId; queued = false;
      move(e, null); before = e;
      el.setPointerCapture(e.pointerId); e.preventDefault();
    }, { signal });
    el.addEventListener('pointermove', on, { signal });
    el.addEventListener('pointerup', stop, { signal }); el.addEventListener('pointercancel', stop, { signal });
  }
  private key(e: KeyboardEvent): void {
    // Beim Profi-Schwung zählt die Leertaste auch mitten im Schwung
    if (e.key === ' ' && !e.repeat) { e.preventDefault(); this.hands.hit(); return; }
    if (!this.hands.free()) return;
    const s = this.state, map: Record<string, () => void> = {
      ArrowUp: () => s.setPower(s.shot.power + 0.01), ArrowDown: () => s.setPower(s.shot.power - 0.01),
      ArrowLeft: () => s.turn(-STEP[s.mode]), ArrowRight: () => s.turn(STEP[s.mode]),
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
