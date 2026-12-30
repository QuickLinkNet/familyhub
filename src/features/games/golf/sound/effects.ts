import { bar, bell, finish, hiss, layer, loop, make, pitch, sing, sweep } from './synth';
import type { Wave } from './synth';

const bump = (k: number, at: number, wide: number) => Math.exp(-(((k - at) / wide) ** 2));
const knock = (hz: number, decay = 60) => layer(0.3, [sweep(0.25, hz * 1.5, hz, decay), 0, 1], [sweep(0.12, hz * 2.9, hz * 2.6, decay * 1.7), 0, 0.5], [hiss(0.03, (k) => [4200, 0.9, (1 - k) ** 2]), 0, 0.9]);

/** Jeder Klang im Spiel als Rezept. Der Name ist zugleich der Schlüssel zum Abspielen. */
export const EFFECTS = {
  // Bedienung
  tick: () => finish(sweep(0.035, 1500, 1100, 110), 0.5),
  pop: () => finish(sweep(0.11, 420, 900, 26, 0.6), 0.6),
  aim: () => finish(layer(0.16, [sweep(0.15, 700, 1050, 30), 0, 1], [sweep(0.1, 1400, 2100, 45), 0.02, 0.3]), 0.5),
  // Schlag
  back: () => finish(hiss(0.5, (k) => [380 + 500 * k, 0.7, bump(k, 0.6, 0.3)]), 0.25),
  whoosh: () => finish(hiss(0.34, (k) => [500 + 3400 * k * k, 0.45, bump(k, 0.62, 0.2)]), 0.6),
  perfect: () => finish(layer(1.7, [knock(980), 0, 1.5], ...['c6', 'e6', 'g6', 'c7'].map((n, i) => [bell(pitch(n), 1.3), 0.05 + i * 0.06, 0.42] as [Wave, number, number])), 0.9),
  good: () => finish(layer(0.6, [knock(860), 0, 1.4], [bar(pitch('g5'), 0.45), 0.04, 0.35]), 0.85),
  off: () => finish(layer(0.5, [knock(430, 34), 0, 1.2], [sweep(0.4, 300, 170, 9), 0.05, 0.25]), 0.8),
  turbo: () => finish(layer(1.5, [hiss(1.3, (k) => [300 + 2600 * (1 - k) ** 1.6, 0.5, Math.min(1, k * 24) * (1 - k) ** 1.7]), 0, 1.3], [sweep(0.9, 120, 48, 5), 0, 1.2], [sweep(0.5, 420, 1500, 7), 0.02, 0.28]), 0.95),
  knock: () => finish(layer(0.6, [sweep(0.3, 340, 150, 20), 0, 1.1], [sweep(0.16, 880, 520, 34), 0, 0.6], [bar(pitch('g4'), 0.5), 0.01, 0.6], [hiss(0.05, (k) => [1900, 0.8, (1 - k) ** 2]), 0, 0.7]), 0.9),
  // Große Show: Auftritt der Figur, Jubelruf, Serie, Wende im Flug, Einschlag, Herzklopfen am Loch
  enter: () => finish(layer(1.1, [hiss(0.4, (k) => [600 + 4200 * k, 0.5, bump(k, 0.75, 0.22)]), 0, 1.2], [sweep(0.7, 170, 60, 7), 0.24, 1.2], ...['c5', 'g5', 'c6'].map((n) => [bar(pitch(n), 0.7), 0.26, 0.5] as [Wave, number, number])), 0.85),
  juhu: () => finish(layer(1.2, ...[1, 1.26, 1.5].map((up, i) => [cheer(up), i * 0.025, 1 - i * 0.2] as [Wave, number, number])), 0.75),
  combo: () => finish(layer(1.3, ...['g5', 'c6', 'e6', 'g6', 'c7'].map((n, i) => [bell(pitch(n), 0.8), i * 0.055, 0.6] as [Wave, number, number])), 0.6),
  zip: () => finish(layer(0.45, [sweep(0.35, 380, 2400, 7, 0.7), 0, 0.8], [hiss(0.4, (k) => [1200 + 5000 * k, 0.5, bump(k, 0.35, 0.25)]), 0, 0.9]), 0.65),
  dive: () => finish(layer(0.9, [sweep(0.85, 1900, 320, 1.6, 0.8), 0, 0.55], [hiss(0.8, (k) => [3200 - 2400 * k, 0.5, k * (1 - k) * 3]), 0, 0.8]), 0.55),
  /** Eine Münze landet. */
  coin: () => finish(layer(0.4, [bell(pitch('b5'), 0.2), 0, 0.5], [bell(pitch('e6'), 0.35), 0.05, 0.6]), 0.4),
  boom: () => finish(layer(1.4, [sweep(1.1, 130, 34, 4), 0, 1.5], [sweep(0.25, 300, 70, 14), 0, 0.9], [hiss(1, (k) => [900 * (1 - k) + 120, 0.7, Math.min(1, k * 50) * (1 - k) ** 2.6]), 0, 1.4]), 0.95),
  ice: () => finish(layer(0.8, ...[[0, 'e7'], [0.03, 'b6'], [0.07, 'g7']].map(([at, n]) => [bell(pitch(n as string), 0.5), at, 0.5] as [Wave, number, number]), [hiss(0.6, (k) => [5200 - 1800 * k, 0.6, Math.min(1, k * 20) * (1 - k) ** 1.8]), 0, 0.8]), 0.6),
  beat: () => finish(layer(0.36, [sweep(0.16, 95, 48, 16), 0, 1], [sweep(0.16, 82, 44, 18), 0.15, 0.75]), 0.95),
  // Caddie-Tierchen: vergnügtes Quieken, mitfühlendes Seufzen
  yip: () => finish(sing(0.5, (k) => { const i = (k * 2) % 1; return [720 + 380 * i + (k > 0.5 ? 180 : 0), 900, 2300, Math.min(1, i * 9) * (1 - i) ** 0.8]; }), 0.4),
  aww: () => finish(sing(0.8, (k) => [620 - 260 * k, 700 - 250 * k, 1300 - 400 * k, Math.min(1, k * 12) * (1 - k) ** 0.7]), 0.4),
  // Landung
  green: () => finish(layer(0.24, [sweep(0.22, 190, 85, 26), 0, 1], [hiss(0.07, (k) => [900, 0.8, (1 - k) ** 2]), 0, 0.5]), 0.75),
  grass: () => finish(layer(0.32, [sweep(0.2, 150, 70, 24), 0, 0.8], [hiss(0.28, (k) => [2600 - 900 * k, 0.8, (1 - k) ** 2.4]), 0, 0.9]), 0.7),
  sand: () => finish(hiss(0.5, (k) => [1500 - 900 * k, 1.1, Math.min(1, k * 30) * (1 - k) ** 3]), 0.75),
  leaves: () => finish(layer(0.7, ...[0, 0.05, 0.11, 0.2, 0.31].map((at, i) => [hiss(0.22, (k) => [3600 - i * 380, 0.9, Math.min(1, k * 12) * (1 - k) ** 2]), at, 1 - i * 0.15] as [Wave, number, number])), 0.7),
  // Putten
  putt: () => finish(layer(0.16, [sweep(0.12, 900, 620, 48), 0, 1], [hiss(0.02, (k) => [3000, 0.9, (1 - k) ** 2]), 0, 0.6]), 0.6),
  cup: () => finish(layer(0.75, [sweep(0.1, 520, 300, 40), 0, 1], [sweep(0.09, 610, 380, 44), 0.09, 0.8], [sweep(0.08, 560, 360, 50), 0.17, 0.55], [bar(pitch('c6'), 0.5), 0.2, 0.5]), 0.85),
  water: () => finish(layer(1.5, [hiss(1.1, (k) => [2900 * (1 - k) ** 1.6 + 260, 0.8, Math.min(1, k * 40) * (1 - k) ** 2.2]), 0, 1.3], [sweep(0.3, 260, 90, 12), 0, 0.9],
    ...[[0.16, 380, 900], [0.27, 520, 1250], [0.36, 440, 1000], [0.5, 700, 1500], [0.63, 600, 1300]].map(([at, a, b]) => [sweep(0.09, a, b, 30, 1.6), at, 0.3] as [Wave, number, number])), 0.9),
  // Freude
  clap: () => finish(applause(2.6), 0.6, 0.4),
  win: () => finish(layer(2.2, ...['g4', 'c5', 'e5', 'g5', 'c6'].map((n, i) => [bar(pitch(n), 1), i * 0.1, 0.8] as [Wave, number, number]), ...['e6', 'g6', 'c7'].map((n, i) => [bell(pitch(n), 1.2), 0.52 + i * 0.07, 0.35] as [Wave, number, number])), 0.85),
  land: () => finish(layer(0.8, [bar(pitch('e5'), 0.6), 0, 0.7], [bar(pitch('g5'), 0.6), 0.11, 0.7]), 0.6),
  oops: () => finish(layer(0.9, [bar(pitch('e4'), 0.6), 0, 0.8], [bar(pitch('c4'), 0.7), 0.17, 0.8]), 0.6),
  evening: () => finish(layer(2.6, ...['c7', 'g6', 'e6', 'c6', 'g5'].map((n, i) => [bell(pitch(n), 1.6), i * 0.17, 0.5] as [Wave, number, number])), 0.5),
  morning: () => finish(layer(2.6, ...['g5', 'c6', 'e6', 'g6', 'c7'].map((n, i) => [bell(pitch(n), 1.6), i * 0.15, 0.5] as [Wave, number, number])), 0.5),
  // Natur
  bird: () => finish(layer(0.9, ...[[0, 3100, 4300], [0.12, 4200, 3300], [0.24, 3400, 4700], [0.42, 4600, 3700], [0.52, 3800, 4500]].map(([at, a, b]) => [chirp(0.09, a, b), at, 1] as [Wave, number, number])), 0.35),
  bird2: () => finish(layer(1, ...[0, 0.17, 0.34, 0.51].map((at, i) => [chirp(0.12, 2500 + i * 130, 2150 + i * 130), at, 1 - i * 0.15] as [Wave, number, number])), 0.3),
  gull: () => finish(layer(1.6, ...[[0, 0.36], [0.44, 0.3], [0.8, 0.26], [1.12, 0.24]].map(([at, len]) => [cry(len), at, 1 - at * 0.35] as [Wave, number, number])), 0.35),
  // Schleifen
  sea: () => finish(loop(hiss(17, (_, t) => { const w = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 7.5), v = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 5 + 2); return [260 + 620 * w ** 3 + 260 * v ** 4, 1.2, 0.25 + 0.75 * w ** 3 + 0.4 * v ** 4]; }), 2), 0.6, 0),
  crickets: () => finish(loop(make(9, (t) => {
    const one = (hz: number, rate: number, on: number) => Math.sin(2 * Math.PI * hz * t) * Math.max(0, Math.sin(2 * Math.PI * rate * t)) ** 2 * Math.max(0, Math.min(1, Math.sin(2 * Math.PI * on * t) * 4));
    return one(4350, 27, 0.8) + 0.6 * one(4820, 31, 0.57) + 0.35 * one(3980, 23, 0.41);
  }), 1), 0.3, 0),
  flight: () => finish(loop(hiss(3.5, () => [900, 0.5, 1]), 0.5), 0.6, 0),
} satisfies Record<string, () => Wave>;
export type Effect = keyof typeof EFFECTS;

/** „Ju-huu!“ aus einer Kehle, `up` hebt die Stimme. */
function cheer(up: number): Wave {
  return sing(1.05, (k) => {
    if (k < 0.24) { const i = k / 0.24; return [300 * up * (1 + 0.12 * i), 330, 2300 - 1400 * i, Math.min(1, i * 6) * Math.min(1, (1 - i) * 5)]; }
    if (k < 0.3) return [0, 0, 0, 0];
    const i = (k - 0.3) / 0.7;
    return [(470 + 60 * Math.sin(Math.PI * Math.min(1, i * 1.5))) * up, 430, 950, Math.min(1, i * 9) * (1 - i) ** 0.7];
  });
}
function chirp(seconds: number, a: number, b: number): Wave { const s = sweep(seconds, a, b, 0); for (let i = 0; i < s.length; i++) s[i] *= Math.sin((Math.PI * i) / s.length) ** 1.5; return s; }
function cry(seconds: number): Wave {
  let phase = 0;
  return make(seconds, (t) => { const k = t / seconds; phase += (2 * Math.PI * (900 + 520 * Math.sin(Math.PI * k ** 0.7))) / 44100; return (Math.sin(phase) + 0.5 * Math.sin(2 * phase) + 0.25 * Math.sin(3 * phase)) * Math.sin(Math.PI * k); });
}
function applause(seconds: number): Wave {
  const hands = Array.from({ length: 5 }, (_, i) => finish(hiss(0.045, (k) => [1100 + i * 260, 0.6, (1 - k) ** 2.5]), 1)), parts: [Wave, number, number][] = [];
  // Vier Leute klatschen, jeder in seinem eigenen Takt
  for (let p = 0; p < 7; p++) for (let t = p * 0.05; t < seconds - 0.1; t += 0.17 + p * 0.011) parts.push([hands[p % 5], t + ((p * 37 + parts.length * 13) % 10) * 0.003, (1 - t / seconds) * (0.6 + ((p * 7 + parts.length) % 5) * 0.1)]);
  return layer(seconds, ...parts);
}
