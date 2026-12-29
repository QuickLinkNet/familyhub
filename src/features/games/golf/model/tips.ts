import type { Aiming } from './aiming.ts';
import { FULL, TRICKS } from './boost.ts';
import type { Advice } from './caddie.ts';
import type { Course, Flight, Wind } from './flight.ts';
import type { Outcome } from './round.ts';

/** Was das Caddie-Tierchen sagt. Der wichtigste Tipp kommt zuerst, `n` wechselt ab, damit es nicht immer dasselbe ist. */
const pick = (lines: string[], n: number) => lines[n % lines.length];

/** Höhenunterschied zur Fahne und Zug zur Seite, die auf dem Grün etwas ausmachen. */
const HILL = 0.18, PULL = 0.045, BREEZE = 1.8;

function puttTip(course: Course, { from, shot }: Aiming, n: number): string {
  const { pin } = course.hole, far = Math.hypot(pin.x - from.x, pin.z - from.z), up = course.height(pin.x, pin.z) - course.height(from.x, from.z), straight = Math.atan2(pin.x - from.x, -(pin.z - from.z)), off = Math.sin(shot.aim - straight), lines: string[] = [];
  if (far < 1.6) return pick(['Den schaffst du!', 'Fast drin. Ganz ruhig!'], n);
  if (up > HILL) lines.push('Es geht bergauf. Die Kraft passt schon!');
  if (up < -HILL) lines.push('Bergab! Der rollt fast von allein.');
  if (Math.abs(off) > PULL) lines.push(`Der Rasen zieht nach ${off > 0 ? 'links' : 'rechts'}. Folge der Linie!`);
  if (far > 9) lines.push('Ganz schön weit! Lass dir Zeit.');
  return pick([...lines, 'Die Linie führt genau ins Loch.', 'Tief durchatmen, dann los!'], n);
}
function shotTip(course: Course, state: Aiming, wind: Wind, advice: Advice, n: number): string {
  const { from, shot: { aim }, flight, charge } = state, tail = wind.x * Math.sin(aim) - wind.z * Math.cos(aim), cross = wind.x * Math.cos(aim) + wind.z * Math.sin(aim), lie = course.ground(from.x, from.z), lines: string[] = [];
  if (flight.hit) lines.push('Da dreht sich was! Warte auf eine Lücke.');
  if (lie === 'bunker') lines.push('Uff, Sand! Triff die goldene Mitte.');
  if (lie === 'rough') lines.push('Hohes Gras! Ziel ganz genau.');
  if (advice.boost && advice.bold) lines.push(`Mit ${TRICKS[advice.boost].name} kommst du weiter!`);
  if (charge >= FULL) lines.push('Dein Turbo ist voll. Zeig, was du kannst!');
  if (advice.safe && advice.bold) lines.push('Sicher oder mutig? Du entscheidest!');
  if (Math.abs(cross) > BREEZE) lines.push(`Der Wind schiebt nach ${cross > 0 ? 'rechts' : 'links'}.`);
  if (tail > BREEZE) lines.push('Rückenwind! Heute fliegt er weiter.');
  if (tail < -BREEZE) lines.push('Gegenwind! Der kostet ein paar Meter.');
  return pick([...lines, 'Tippe, wenn der Zeiger im Gold steht!', 'Ich glaub an dich!'], n);
}
export const tipFor = (course: Course, state: Aiming, wind: Wind, advice: Advice, n: number): string => (state.mode === 'putt' ? puttTip(course, state, n) : shotTip(course, state, wind, advice, n));

export interface Reaction { feeling: 'joy' | 'calm' | 'sad'; text: string }
/** Der Ball liegt: freuen, trösten oder mitleiden. `far`: Meter bis zur Fahne. */
export function reactionTo({ kind, title }: Outcome, { rest }: Flight, putting: boolean, far: number, n: number): Reaction {
  if (kind === 'holed') return { feeling: 'joy', text: pick(['Drin! Du bist spitze!', 'Jaaa! Mitten rein!', 'Juhu! Das war klasse!'], n) };
  if (rest.ground === 'water') return { feeling: 'sad', text: pick(['Brr, ganz schön nass!', 'Platsch! Halb so wild.'], n) };
  if (kind === 'penalty') return { feeling: 'sad', text: 'Huch, so viele Bäume!' };
  if (title === 'Weiter geht’s!') return { feeling: 'calm', text: 'Beim nächsten Mal klappt’s!' };
  if (putting) return far < 1.5 ? { feeling: 'calm', text: 'Knapp! Den machst du jetzt rein.' } : { feeling: 'sad', text: 'Ohh, vorbei!' };
  if (far < 6) return { feeling: 'joy', text: pick(['So nah dran, wow!', 'Boah, was für ein Schlag!'], n) };
  if (rest.ground === 'green') return { feeling: 'joy', text: 'Schön aufs Grün!' };
  if (rest.ground === 'bunker') return { feeling: 'sad', text: 'Oje, Sand überall!' };
  if (rest.ground === 'fairway') return { feeling: 'joy', text: pick(['Guter Schlag!', 'Klasse, weiter so!'], n) };
  return { feeling: 'calm', text: 'Macht nichts, weiter geht’s!' };
}
