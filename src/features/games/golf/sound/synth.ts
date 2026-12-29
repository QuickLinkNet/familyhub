/** Klangbausteine: reine Rechnung ohne Browser, deshalb auch einzeln prüfbar. Kein einziges fremdes Tonstück. */
export const RATE = 44100;
export type Wave = Float32Array<ArrayBufferLike>;

let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };

export function make(seconds: number, at: (t: number, i: number) => number): Wave {
  const out = new Float32Array(Math.round(seconds * RATE));
  for (let i = 0; i < out.length; i++) out[i] = at(i / RATE, i);
  return out;
}
/** Sinus mit gleitender Tonhöhe. */
export function sweep(seconds: number, from: number, to: number, decay: number, bend = 1): Wave {
  let phase = 0;
  return make(seconds, (t) => { phase += (2 * Math.PI * (from + (to - from) * (t / seconds) ** bend)) / RATE; return Math.sin(phase) * Math.exp(-t * decay); });
}
/** Rauschen durch ein bewegliches Bandfilter. `shape` liefert Mitte (Hz), Breite und Lautstärke. */
export function hiss(seconds: number, shape: (k: number, t: number) => [number, number, number]): Wave {
  let low = 0, band = 0;
  return make(seconds, (t) => {
    const [hz, wide, loud] = shape(t / seconds, t), f = 2 * Math.sin((Math.PI * Math.min(hz, RATE / 6.5)) / RATE);
    low += f * band;
    band += f * (rnd() - low - wide * band);
    return band * loud * wide;
  });
}
export const mixInto = (to: Wave, from: Wave, at = 0, loud = 1): Wave => { const o = Math.round(at * RATE); for (let i = 0; i < from.length && i + o < to.length; i++) to[i + o] += from[i] * loud; return to; };
export const layer = (seconds: number, ...parts: [Wave, number, number][]): Wave => parts.reduce<Wave>((all, [w, at, loud]) => mixInto(all, w, at, loud), new Float32Array(Math.round(seconds * RATE)));
/** Auf Zielpegel bringen und die Enden weich machen: kein Knacken, kein Übersteuern. */
export function finish(w: Wave, peak = 0.8, fade = 0.004): Wave {
  let top = 1e-6;
  for (const v of w) top = Math.max(top, Math.abs(v));
  const n = Math.min(w.length >> 1, Math.round(fade * RATE));
  for (let i = 0; i < w.length; i++) w[i] *= (peak / top) * (n ? Math.min(1, (w.length - 1 - i) / n) : 1);
  return w;
}
/** Nahtlose Schleife: das Ende blendet in den Anfang über. */
export function loop(w: Wave, cross: number): Wave {
  const n = Math.round(cross * RATE), out = w.slice(0, w.length - n);
  for (let i = 0; i < n; i++) { const k = i / n; out[i] = w[i] * Math.sqrt(k) + w[w.length - n + i] * Math.sqrt(1 - k); }
  return out;
}

/** Gezupfte Saite (Karplus-Strong), klingt nach Ukulele. */
export function pluck(hz: number, seconds = 1.5, bright = 0.5, hold = 0.996): Wave {
  const n = RATE / hz - 0.5, size = Math.floor(n), rest = n - size, line = new Float32Array(size + 1);
  let last = 0;
  for (let i = 0; i <= size; i++) { last += (rnd() - last) * bright; line[i] = last; }
  let mean = 0;
  for (const v of line) mean += v / line.length;
  for (let i = 0; i < line.length; i++) line[i] -= mean;
  let p = 0, tap = 0;
  return finish(make(seconds, (t) => {
    const a = line[p], b = line[(p + 1) % line.length], out = a + (b - a) * (1 - rest);
    line[p] = hold * (0.5 * out + 0.5 * tap); tap = out;
    p = (p + 1) % line.length;
    return out * Math.min(1, t * 900);
  }), 0.8, 0.12);
}
/** Holzstab mit Resonanzrohr, klingt nach Marimba. */
export function bar(hz: number, seconds = 0.9): Wave {
  return finish(make(seconds, (t) => Math.min(1, t * 700) * (Math.sin(2 * Math.PI * hz * t) * Math.exp(-t * 5.2) + Math.sin(2 * Math.PI * hz * 3.93 * t) * 0.28 * Math.exp(-t * 17) + Math.sin(2 * Math.PI * hz * 9.2 * t) * 0.07 * Math.exp(-t * 42))), 0.8, 0.05);
}
/** Glöckchen für besondere Momente. */
export function bell(hz: number, seconds = 1.4): Wave {
  return finish(make(seconds, (t) => Math.min(1, t * 1200) * (Math.sin(2 * Math.PI * hz * t) * Math.exp(-t * 3.4) + Math.sin(2 * Math.PI * hz * 2.76 * t) * 0.35 * Math.exp(-t * 6) + Math.sin(2 * Math.PI * hz * 5.4 * t) * 0.14 * Math.exp(-t * 11))), 0.8, 0.1);
}
/**
 * Kleine Comic-Stimme: ein Ton, dessen Klangfarbe von Vokal zu Vokal gleitet. `at` liefert Tonhöhe (Hz), die beiden
 * Klanggipfel des Vokals (Hz) und die Lautstärke.
 */
export function sing(seconds: number, at: (k: number) => [number, number, number, number]): Wave {
  let phase = 0;
  return make(seconds, (t) => {
    const [hz, low, high, loud] = at(t / seconds);
    if (!loud) return 0;
    phase += (2 * Math.PI * hz * (1 + 0.012 * Math.sin(t * 38))) / RATE;
    let v = 0;
    for (let n = 1; n <= 14; n++) { const f = n * hz; v += (Math.sin(n * phase) / n ** 0.6) * (Math.exp(-(((f - low) / 190) ** 2)) + 0.5 * Math.exp(-(((f - high) / 260) ** 2)) + 0.04); }
    return v * loud;
  });
}
/** Weicher Flächenklang für den Abend. */
export function pad(hz: number, seconds: number): Wave {
  return finish(make(seconds, (t) => {
    const env = Math.min(1, t / 0.9) * Math.min(1, (seconds - t) / 1.1);
    let v = 0;
    for (const d of [-0.0023, 0, 0.0021]) v += Math.sin(2 * Math.PI * hz * (1 + d) * t) + 0.28 * Math.sin(4 * Math.PI * hz * (1 + d) * t + 1) + 0.08 * Math.sin(6 * Math.PI * hz * (1 + d) * t);
    return v * env;
  }), 0.8, 0.02);
}
const STEP: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
/** „g4“ → 392 Hz */
export const pitch = (name: string): number => 440 * 2 ** ((STEP[name[0]] + (name[1] === '#' ? 1 : 0) + (Number(name.at(-1)) - 4) * 12 - 9) / 12);
