import type { P } from '../course.ts';
import { join, toLine } from '../hole.ts';
import type { HoleSpec } from '../hole.ts';
import { fbm, smooth } from '../noise.ts';

const COAST: P[] = [[-26, 12], [-64, -58], [-70, -130], [-34, -192]];
const BACK: P[] = [[-140, -262], [10, -276], [104, -256]];
const WEST: P[] = [[-150, 20], [-156, -210]];
const PIN = { x: 25, z: -190 };

/** Über die Bucht oder außen herum: sicher gegen mutig. */
export const muehlenbucht: HoleSpec = {
  id: 'muehlenbucht', number: 3, name: 'Mühlenbucht', hint: 'Mutig über die Bucht oder sicher außen herum', par: 4,
  pin: PIN, safe: { x: -41, z: -84 }, bold: { x: PIN.x - 5, z: PIN.z + 13 },
  area: { cx: 0, cz: -120, size: 440 }, map: { x0: -98, x1: 82, z0: 26, z1: -244 }, turn: [-1.08, 0.5],
  way: [[-15, -30], [-34, -56], [-50, -94], [-46, -132], [-18, -166], [14, -186]], width: 12.5,
  green: { radius: 17.5, dx: 1.5, dz: 2 },
  bunkers: [{ x: 5, z: -171.5, a: 8, b: 4.4, r: 0.55 }, { x: 48.5, z: -183, a: 4.6, b: 7.6, r: -0.3 }, { x: -68, z: -100, a: 5.5, b: 9, r: 0.2 }],
  teeTop: 10,
  plateau: (_, z) => 5.6 + 0.1 * (PIN.z - z),
  hills: (x, z) => 3 + 24 * fbm(x * 0.017 + 8, z * 0.017 + 3, 3) * smooth(-40, -120, x + (z + 240) * -0.1 - 0) + 13 * smooth(-205, -262, z),
  shore: (x, z) => {
    let d = 27 - Math.hypot(x - 1, (z - 10) * 0.9);
    d = join(d, 36 - toLine(x, z, COAST), 14);
    d = join(d, 36 - Math.hypot(x - 26, z + 194), 10);
    d = join(d, 46 - toLine(x, z, BACK), 18);
    return join(d, 62 - toLine(x, z, WEST), 16);
  },
  near: [{ x: -18, z: -160 }, { x: -46, z: -128 }, { x: 0, z: 0 }],
  movers: [],
  decor: {
    mill: { x: -37, z: -206, scale: 1.9, turn: 0.42 },
    tower: { x: 96, z: -214, scale: 1.5 },
    houses: [
      { x: -84, z: -196, wall: '#fff3dd', roof: '#e8613c', turn: 0.5 }, { x: -97, z: -188, wall: '#ffe1c4', roof: '#3d8fb5', turn: 0.8 }, { x: -92, z: -210, wall: '#ffffff', roof: '#e8a23c', turn: 0.3 },
      { x: 70, z: -240, wall: '#fff3dd', roof: '#e8613c', turn: -0.4 }, { x: 82, z: -246, wall: '#ffe9ec', roof: '#3d8fb5', turn: -0.6 }, { x: 58, z: -250, wall: '#ffffff', roof: '#d9568c', turn: -0.2 },
    ],
    balloons: [{ x: -40, y: 58, z: -150, scale: 2.1, tones: ['#ff5d5d', '#fff3dd'] }, { x: 82, y: 62, z: -230, scale: 2.2, tones: ['#ffc233', '#ff8a3c'] }, { x: 112, y: 104, z: -470, scale: 2.7, tones: ['#5a6cf0', '#bfe3ff'] }],
    boats: [{ x: 74, z: -118, scale: 1.7, turn: 0.5, sail: '#ff8a3c' }, { x: 128, z: -190, scale: 1.8, turn: -0.4, sail: '#ff5d8a' }, { x: 58, z: -64, scale: 1.3, turn: 2.6, sail: '#ffd23e' }],
    posts: [[-6.4, -9], [8.7, -4.6], [-24, -38], [-40, -72], [-47, -108], [-38, -142], [-14, -170], [8, -176], [43, -188], [40, -207], [6, -203]],
    places: [{ x: 0, z: 0, r: 62 }, { x: -44, z: -100, r: 48 }, { ...PIN, r: 48 }],
    forest: {
      seed: 4242, wide: 400, from: 40, to: -290, pink: 0.68, gold: 0.2, palms: 0.2,
      open: (x, z) => { const t = z / PIN.z; return t >= -0.12 && t <= 0.93 && x > -14 - t * 26 && x < 16 + t * 34; },
      hand: [
        ['palm', -15.5, -13, 1.25], ['palm2', -19, -6, 1.05], ['pink', 20, -10, 1.25], ['green', 25.5, -3, 1.3], ['bushPink', 14.5, -5.5, 1.0], ['bush', -12.5, -4.5, 1.05],
        ['bushPink', -13.8, -8.8, 0.9], ['bush', 17.2, -3.2, 1.2], ['palm', 49, -203, 1.3], ['palm2', 53.5, -196, 1.1], ['pink', 7, -211, 1.35], ['pink', 44, -214, 1.4], ['green', 23, -218, 1.5], ['gold', 33, -221, 1.35],
      ],
    },
  },
};
