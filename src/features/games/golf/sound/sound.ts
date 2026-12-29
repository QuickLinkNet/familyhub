import type { Effect } from './effects';
import { EIGHTH, LENGTH, notesAt } from './music';
import { RATE } from './synth';
import type { Wave } from './synth';

export type Loudness = 'alles' | 'ohne Musik' | 'aus';
const ORDER: Loudness[] = ['alles', 'ohne Musik', 'aus'];
/** Das Gerät merkt sich die Lautstärke. */
const KEY = 'familyhub-golf-sound';
const stored = (): Loudness => { try { return ORDER.find((level) => level === localStorage.getItem(KEY)) ?? 'alles'; } catch { return 'alles'; } };

/** Einzige Tür zum Ton: abspielen, Schleifen, Musik, leiser stellen. */
export class Sound {
  level: Loudness = stored();
  /** Abends zirpen Grillen, und die Musik wird ruhiger. */
  evening = false;
  private readonly ctx = new AudioContext({ latencyHint: 'interactive' });
  private readonly master = this.ctx.createGain();
  private readonly music = this.ctx.createGain();
  private readonly nature = this.ctx.createGain();
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly loops = new Map<Effect, GainNode>();
  private wind: { gain: GainNode; tone: BiquadFilterNode } | null = null;
  private readonly kitchen = new Worker(new URL('./render.worker.ts', import.meta.url), { type: 'module' });
  private readonly off = new AbortController();
  private step = 0;
  private next = 0;
  private animal = 4;

  constructor() {
    // Alles schon beim Laden aufbauen: sonst stockt genau der erste Schlag
    const ctx = this.ctx, limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -9; limit.ratio.value = 8; limit.release.value = 0.2;
    this.music.connect(this.master); this.nature.connect(this.master); this.master.connect(limit); limit.connect(ctx.destination);
    this.master.gain.value = 0;
    this.apply();
    this.kitchen.onmessage = (e: MessageEvent<[string, Wave]>) => {
      const [name, wave] = e.data, buffer = ctx.createBuffer(1, wave.length, RATE);
      buffer.copyToChannel(wave as Float32Array<ArrayBuffer>, 0);
      this.buffers.set(name, buffer);
    };
    // Browser erlauben Ton erst nach der ersten Berührung
    const { signal } = this.off;
    for (const e of ['pointerup', 'keydown', 'touchend']) window.addEventListener(e, () => { if (ctx.state === 'suspended' && !document.hidden) void ctx.resume(); }, { passive: true, signal });
    document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx.suspend(); else if (navigator.userActivation?.hasBeenActive) void ctx.resume(); }, { signal });
    if (navigator.userActivation?.hasBeenActive) void ctx.resume();
  }
  dispose(): void { this.off.abort(); this.kitchen.terminate(); void this.ctx.close(); }
  private apply(): void {
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.level === 'aus' ? 0 : 1.25, t, 0.15);
    this.music.gain.setTargetAtTime(this.level === 'alles' ? 0.75 : 0, t, 0.3);
    this.nature.gain.setTargetAtTime(0.8, t, 0.5);
  }
  toggle(): Loudness {
    this.level = ORDER[(ORDER.indexOf(this.level) + 1) % ORDER.length];
    try { localStorage.setItem(KEY, this.level); } catch { /* Gilt dann nur bis zum Schließen. */ }
    this.apply();
    return this.level;
  }
  private start(name: string, to: AudioNode, loud: number, at = 0, speed = 1, side = 0, loop = false): GainNode | null {
    const { ctx } = this, buffer = this.buffers.get(name);
    if (!buffer) return null;
    const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
    s.buffer = buffer; s.playbackRate.value = speed; s.loop = loop;
    g.gain.value = loud; p.pan.value = Math.max(-1, Math.min(1, side));
    s.connect(g).connect(p).connect(to); s.start(at);
    return g;
  }
  play(name: Effect, loud = 1, speed = 1, side = 0): void { if (this.level !== 'aus') this.start(name, this.master, loud, 0, speed, side); }

  /** Fahrtwind des Balls: 0 = still, 1 = volles Tempo. */
  rush(k: number): void {
    if (!this.wind) {
      const tone = this.ctx.createBiquadFilter(), gain = this.start('flight', tone, 0, 0, 1, 0, true);
      if (!gain) return;
      tone.type = 'bandpass'; tone.Q.value = 1.4; tone.connect(this.master); this.wind = { gain, tone };
    }
    this.wind.gain.gain.setTargetAtTime(k * 0.35, this.ctx.currentTime, 0.08);
    this.wind.tone.frequency.setTargetAtTime(500 + k * 2200, this.ctx.currentTime, 0.08);
  }

  /** Einmal pro Bild: Musik ein Stück vorausplanen, Natur lebendig halten. */
  tick(dt: number): void {
    const { ctx } = this;
    if (ctx.state !== 'running') return;
    this.bed('sea', 0.75); this.bed('crickets', this.evening ? 0.3 : 0);
    this.animal -= dt;
    if (this.animal < 0) {
      const day = (['bird', 'bird2', 'bird', 'gull'] as const)[Math.floor(Math.random() * 4)];
      if (!this.evening) this.start(day, this.nature, 0.35 + Math.random() * 0.35, 0, 0.92 + Math.random() * 0.16, Math.random() * 1.6 - 0.8);
      this.animal = 2.5 + Math.random() * 6;
    }
    if (this.next < ctx.currentTime - 0.3) this.next = ctx.currentTime + 0.1;
    while (this.next < ctx.currentTime + 0.35) {
      const eighth = this.evening ? EIGHTH.evening : EIGHTH.day;
      if (this.level === 'alles') for (const n of notesAt(this.step, this.evening)) this.start(`${n.voice} ${n.name}`, this.music, n.loud, this.next + n.at * eighth, 1, n.voice === 'bar' ? 0.18 : -0.15);
      this.next += eighth;
      this.step = (this.step + 1) % LENGTH;
    }
  }
  private bed(name: Effect, loud: number): void {
    let g = this.loops.get(name);
    if (!g) { const made = this.start(name, this.nature, 0, 0, 1, 0, true); if (!made) return; this.loops.set(name, (g = made)); }
    g.gain.setTargetAtTime(loud, this.ctx.currentTime, 1.2);
  }
}
