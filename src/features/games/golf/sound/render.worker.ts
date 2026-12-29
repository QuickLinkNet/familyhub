import { EFFECTS } from './effects';
import { voice, voices } from './music';

/** Rechnet alle Klänge neben dem Spiel her, damit kein einziges Bild darauf warten muss. */
const send = (name: string, wave: Float32Array) => (self as unknown as Worker).postMessage([name, wave], [wave.buffer]);
for (const [name, build] of Object.entries(EFFECTS)) send(name, build());
for (const [kind, name] of voices()) send(`${kind} ${name}`, voice(kind, name));
