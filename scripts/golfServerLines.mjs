import { HOLES } from '../src/features/games/golf/model/holes/index.ts';

const list = values => `[${values.join(', ')}]`;
/** Die Zeilen, die in `api/services/GolfHoles.php` stehen müssen. Der Test vergleicht sie, damit Server und Spiel nie auseinanderlaufen. */
export const holeLines = () => Object.values(HOLES).map(({ id, number, name, par, pin, area: { cx, cz, size }, near }) =>
  `'${id}' => ['number' => ${number}, 'name' => '${name}', 'par' => ${par}, 'pin' => ${list([pin.x, pin.z])}, 'area' => ${list([cx - size / 2, cx + size / 2, cz - size / 2, cz + size / 2])}, 'near' => ${list(near.map(({ x, z }) => list([x, z])))}],`);
