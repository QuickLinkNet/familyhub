import { bar, pad, pitch, pluck } from './synth';
import type { Wave } from './synth';

/** Eigene kleine Melodie. Ein Takt = acht Achtel, Punkt = Pause. */
interface Bar { chord: string[]; tune: string }
const SONG: Bar[] = [
  { chord: ['c4', 'e4', 'g4', 'c5'], tune: 'e5 . g5 . a5 g5 e5 .' }, { chord: ['g3', 'd4', 'g4', 'b4'], tune: 'd5 . e5 d5 b4 . g4 .' },
  { chord: ['a3', 'e4', 'a4', 'c5'], tune: 'c5 . e5 . a5 . g5 e5' }, { chord: ['f3', 'c4', 'f4', 'a4'], tune: 'f5 . e5 c5 a4 . . .' },
  { chord: ['c4', 'e4', 'g4', 'c5'], tune: 'e5 . g5 . c6 . a5 g5' }, { chord: ['f3', 'c4', 'f4', 'a4'], tune: 'a5 . f5 . a5 g5 f5 .' },
  { chord: ['g3', 'd4', 'g4', 'b4'], tune: 'g5 . d5 . b4 d5 e5 d5' }, { chord: ['c4', 'e4', 'g4', 'c5'], tune: 'c5 . . g4 c5 . . .' },
  { chord: ['a3', 'e4', 'a4', 'c5'], tune: '. . . . . . . .' }, { chord: ['f3', 'c4', 'f4', 'a4'], tune: '. . . . . . . .' },
  { chord: ['c4', 'e4', 'g4', 'c5'], tune: '. . . . e5 . g5 .' }, { chord: ['g3', 'd4', 'g4', 'b4'], tune: 'd5 . . . . . . .' },
];
const PICK = [0, 2, 1, 3, 2, 1, 3, 2];
export type Voice = 'pluck' | 'bar' | 'pad';
export interface Note { at: number; voice: Voice; name: string; loud: number }
export const EIGHTH = { day: 60 / 104 / 2, evening: 60 / 76 / 2 };
export const LENGTH = SONG.length * 8;

/** Alle Töne eines Achtels. Abends langsamer, ohne Holzstäbe, mit weicher Fläche darunter. */
export function notesAt(step: number, evening: boolean): Note[] {
  const { chord, tune } = SONG[Math.floor(step / 8) % SONG.length], k = step % 8, out: Note[] = [], melody = tune.split(' ')[k];
  const swing = k % 2 ? 0.12 : 0;
  if (evening) {
    if (k === 0) for (const name of chord.slice(0, 3)) out.push({ at: 0, voice: 'pad', name, loud: 0.13 });
    if (k % 2 === 0) out.push({ at: 0, voice: 'pluck', name: chord[PICK[k]], loud: 0.24 });
    if (melody !== '.' && k % 4 === 0) out.push({ at: 0, voice: 'pluck', name: melody, loud: 0.3 });
  } else {
    out.push({ at: swing, voice: 'pluck', name: chord[PICK[k]], loud: k === 0 ? 0.36 : 0.22 });
    if (k === 4) out.push({ at: 0, voice: 'pluck', name: chord[1], loud: 0.2 });
    if (melody !== '.') out.push({ at: swing, voice: 'bar', name: melody, loud: k % 4 === 0 ? 0.36 : 0.28 });
  }
  return out;
}
export function voice(kind: Voice, name: string): Wave { const hz = pitch(name); return kind === 'bar' ? bar(hz) : kind === 'pad' ? pad(hz, EIGHTH.evening * 8 + 0.9) : pluck(hz, 1.7, 0.45, 0.9965); }
/** Jeder Ton, der im Stück vorkommt, genau einmal. */
export function voices(): [Voice, string][] {
  const seen = new Set<string>();
  for (const evening of [false, true]) for (let s = 0; s < LENGTH; s++) for (const n of notesAt(s, evening)) seen.add(`${n.voice} ${n.name}`);
  return [...seen].map((s) => s.split(' ') as [Voice, string]);
}
