import { buildHole } from '../hole.ts';
import type { Hole, HoleId } from '../hole.ts';
import { ballonkueste } from './ballonkueste.ts';
import { muehlenbucht } from './muehlenbucht.ts';
import { riesenmuehle } from './riesenmuehle.ts';

/** Alle Bahnen in Spielreihenfolge. Loch und Rechteck prüft auch der Server (api/services/GolfHoles.php). */
export const HOLES: Record<HoleId, Hole> = { riesenmuehle: buildHole(riesenmuehle), ballonkueste: buildHole(ballonkueste), muehlenbucht: buildHole(muehlenbucht) };
export const HOLE_IDS = Object.keys(HOLES) as HoleId[];
export const holeOf = (id: string): Hole => HOLES[id as HoleId] ?? HOLES.muehlenbucht;
