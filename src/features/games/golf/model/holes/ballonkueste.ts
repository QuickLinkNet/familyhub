import type { P } from '../course.ts';
import { join, toLine } from '../hole.ts';
import type { HoleSpec } from '../hole.ts';
import { fbm, smooth } from '../noise.ts';

const PIN = { x: 66, z: -354 };
const COAST: P[] = [[-24, 8], [-60, -62], [-86, -150], [-66, -244]];
const TONGUE: P[] = [[-66, -244], [6, -277]];
const LANDING: P[] = [[6, -277], [48, -320], [66, -356]];
const WEST: P[] = [[-178, 20], [-186, -300]];
const BACK: P[] = [[-170, -404], [40, -420], [160, -384]];

/** Lang und weit: Mit vollem Turbo geht es quer über die Bucht, sonst außen herum in drei Schlägen. */
export const ballonkueste: HoleSpec = {
  id: 'ballonkueste', number: 2, name: 'Ballonküste', hint: 'Lang und weit. Hier lohnt sich der Turbo quer über die Bucht', par: 5,
  pin: PIN, safe: { x: -70, z: -152 }, bold: { x: -23, z: -262, boost: 'turbo' },
  area: { cx: -20, cz: -185, size: 520 }, map: { x0: -160, x1: 120, z0: 24, z1: -396 }, turn: [-1.1, 0.6],
  way: [[-24, -36], [-52, -88], [-74, -152], [-68, -216], [-36, -258], [10, -282], [44, -312], [60, -336]], width: 14,
  green: { radius: 17.5, dx: 1, dz: 2 },
  bunkers: [{ x: 45, z: -343, a: 4.6, b: 7.5, r: 0.3 }, { x: 88, z: -347, a: 4.5, b: 7, r: -0.2 }, { x: -93, z: -122, a: 5, b: 9, r: 0.1 }, { x: -45, z: -236, a: 7, b: 4.2, r: 0.5 }],
  teeTop: 13,
  plateau: (x, z) => 6.4 + 0.06 * (PIN.z - z) - 0.035 * (x - PIN.x),
  hills: (x, z) => 3 + 26 * fbm(x * 0.015 + 2, z * 0.015 + 13, 3) * smooth(-70, -150, x) + 16 * smooth(-388, -440, z),
  shore: (x, z) => {
    let d = 30 - Math.hypot(x, (z - 10) * 0.9);
    d = join(d, 35 - toLine(x, z, COAST), 14);
    d = join(d, 28 - toLine(x, z, TONGUE), 12);
    d = join(d, 33 - toLine(x, z, LANDING), 12);
    d = join(d, 66 - toLine(x, z, WEST), 18);
    return join(d, 42 - toLine(x, z, BACK), 16);
  },
  near: [{ x: 32, z: -302 }, { x: 0, z: -276 }, { x: -64, z: -226 }],
  movers: [
    { kind: 'balloon', from: [-52, 46, -128], to: [20, 50, -122], scale: 2.3, period: 15, tones: ['#ff5d5d', '#fff3dd'] },
    { kind: 'balloon', from: [16, 28, -318], to: [70, 26, -300], scale: 1.6, period: 11, tones: ['#5a6cf0', '#bfe3ff'] },
  ],
  decor: {
    tower: { x: 128, z: -386, scale: 1.7 },
    houses: [
      { x: -118, z: -196, wall: '#fff3dd', roof: '#3d8fb5', turn: 0.9 }, { x: -130, z: -184, wall: '#ffe1c4', roof: '#e8613c', turn: 1 }, { x: -126, z: -210, wall: '#ffffff', roof: '#d9568c', turn: 0.8 },
      { x: 22, z: -404, wall: '#fff3dd', roof: '#e8a23c', turn: 0.2 }, { x: 36, z: -410, wall: '#ffe9ec', roof: '#e8613c', turn: 0 }, { x: 8, z: -412, wall: '#ffffff', roof: '#3d8fb5', turn: 0.3 },
    ],
    balloons: [{ x: 118, y: 84, z: -300, scale: 2.4, tones: ['#ffc233', '#ff8a3c'] }, { x: -110, y: 78, z: -330, scale: 2.2, tones: ['#7be05f', '#fff3dd'] }, { x: 60, y: 118, z: -560, scale: 2.8, tones: ['#ff86b3', '#ffe9ec'] }],
    boats: [{ x: 48, z: -84, scale: 1.6, turn: 0.5, sail: '#ffd23e' }, { x: 66, z: -176, scale: 2, turn: -0.4, sail: '#ff8a3c' }, { x: 128, z: -262, scale: 1.8, turn: 0.8, sail: '#ff5d8a' }, { x: -24, z: -330, scale: 1.4, turn: 2.4, sail: '#7be05f' }],
    posts: [[-6.4, -9], [8.7, -4.6], [-45, -35], [-74.5, -91], [-92, -150], [-93, -206], [-59.5, -264], [-4, -296], [62, -296], [44, -361.5], [84, -372]],
    places: [{ x: 0, z: 0, r: 58 }, { x: -70, z: -160, r: 44 }, { x: -12, z: -270, r: 44 }, { ...PIN, r: 46 }],
    forest: {
      seed: 2626, wide: 480, from: 40, to: -440, pink: 0.72, gold: 0.3, palms: 0.32,
      open: (x, z) => z < 8 && z > -346 && x > -30 - 0.18 * Math.max(0, -z) + 0.3 * Math.max(0, -z - 230) && x < 30 + 0.24 * -z,
      hand: [['palm', -15.5, -13, 1.25], ['palm2', -19, -6, 1.05], ['palm', 20, -9, 1.2], ['bushPink', 14.5, -5.5, 1], ['bush', -12.5, -4.5, 1.05], ['palm2', 92, -362, 1.3], ['palm', 86, -374, 1.15], ['pink', 60, -382, 1.4], ['green', 74, -386, 1.45], ['gold', 46, -380, 1.3]],
    },
  },
};
