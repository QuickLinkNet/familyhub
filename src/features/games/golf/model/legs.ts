import { TEE } from './course.ts';
import type { Spot } from './course.ts';
import type { HoleId } from './hole.ts';
import { HOLE_IDS, holeOf } from './holes/index.ts';

/** `stroke`: wenigste Schläge gewinnt. `near`: ein Schlag je Platz, der kleinste Abstand zur Fahne gewinnt. */
export type Mode = 'stroke' | 'near';
export interface Setup { mode: Mode; holes: HoleId[] }
/** Ein Abschnitt des Spiels: eine Bahn vom Abschlag oder ein Schlag von einem festen Platz. */
export interface Leg { hole: HoleId; spot: Spot; limit: number }
/** Danach wird der Ball aufgehoben: niemand soll an einer Bahn verzweifeln. */
export const LIMIT = 10;
export const FIRST: Setup = { mode: 'stroke', holes: ['muehlenbucht'] };

/** Muss zu GolfHoles::legs auf dem Server passen. */
export function legsOf({ mode, holes }: Setup): Leg[] {
  if (mode === 'stroke') return holes.map((hole) => ({ hole, spot: { ...TEE }, limit: LIMIT }));
  if (holes.length === 1) return holeOf(holes[0]).near.map((spot) => ({ hole: holes[0], spot, limit: 1 }));
  return holes.map((hole) => ({ hole, spot: holeOf(hole).near[0], limit: 1 }));
}
export const holesText = (holes: HoleId[]) => (holes.length === 1 ? `Bahn ${holeOf(holes[0]).number}, ${holeOf(holes[0]).name}` : 'Alle drei Bahnen');
export const setupText = ({ mode, holes }: Setup) => (mode === 'near' ? `Nah ran: ${holesText(holes)}` : holesText(holes));
/** Unbekanntes fällt weg, zum Beispiel aus einem alten Spielstand. */
export function readSetup(saved: unknown): Setup {
  const { mode, holes } = (saved ?? {}) as { mode?: unknown; holes?: unknown }, known = HOLE_IDS.filter((id) => Array.isArray(holes) && holes.includes(id));
  return { mode: mode === 'near' ? 'near' : 'stroke', holes: known.length === 1 || known.length === HOLE_IDS.length ? known : FIRST.holes };
}
