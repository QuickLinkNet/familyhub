import type { P } from '../course.ts';
import { join, toLine } from '../hole.ts';
import type { HoleSpec } from '../hole.ts';
import { fbm, smooth } from '../noise.ts';

const PIN = { x: 11, z: -134 };
const MEADOW: P[] = [[0, 0], [16, -66], [11, -136]];
const LEFT: P[] = [[-92, 24], [-98, -190]];
const BACK: P[] = [[-120, -206], [6, -218], [112, -196]];

/** Kurz und freundlich: durch die Flügel der Riesenmühle oder rechts daran vorbei. */
export const riesenmuehle: HoleSpec = {
  id: 'riesenmuehle', number: 1, name: 'Riesenmühle', hint: 'Kurz und leicht. Warte, bis die Flügel den Weg frei machen', par: 3,
  pin: PIN, safe: { x: 25, z: -88 }, bold: { x: PIN.x - 0.5, z: PIN.z + 8 },
  area: { cx: 0, cz: -86, size: 380 }, map: { x0: -52, x1: 68, z0: 18, z1: -162 }, turn: [-1, 1],
  way: [[7, -30], [23, -62], [26, -96], [16, -120]], width: 11.5,
  green: { radius: 15.5, dx: 1, dz: 1.5 },
  bunkers: [{ x: -9, z: -124, a: 6.5, b: 4, r: 0.4 }, { x: 30, z: -141, a: 4, b: 6, r: -0.2 }],
  teeTop: 8,
  plateau: (x, z) => 4.4 + 0.045 * (PIN.z - z) + 0.02 * (x - PIN.x),
  hills: (x, z) => 2 + 17 * fbm(x * 0.018 + 21, z * 0.018 + 5, 3) * smooth(34, 92, Math.abs(x - 6)) + 14 * smooth(-168, -222, z),
  shore: (x, z) => {
    let d = 29 - Math.hypot(x, (z - 10) * 0.9);
    d = join(d, 47 - toLine(x, z, MEADOW), 16);
    d = join(d, 52 - toLine(x, z, LEFT), 18);
    d = join(d, 50 - toLine(x, z, BACK), 18);
    // Ein kleiner Teich links vor dem Grün
    return Math.min(d, Math.hypot((x + 36) * 0.85, z + 108) - 9);
  },
  near: [{ x: 26, z: -76 }, { x: 12, z: -40 }, { x: 0, z: 0 }],
  movers: [{ kind: 'mill', x: -5.5, y: 3, z: -64, scale: 2.7, turn: 0.04, speed: 0.55 }],
  decor: {
    tower: { x: 92, z: -190, scale: 1.4 },
    houses: [
      { x: -58, z: -150, wall: '#fff3dd', roof: '#d9568c', turn: 0.6 }, { x: -72, z: -160, wall: '#ffe9ec', roof: '#e8a23c', turn: 0.9 }, { x: -66, z: -136, wall: '#ffffff', roof: '#3d8fb5', turn: 0.7 },
      { x: 44, z: -192, wall: '#ffe1c4', roof: '#e8613c', turn: -0.3 }, { x: 57, z: -198, wall: '#fff3dd', roof: '#3d8fb5', turn: -0.5 },
    ],
    balloons: [{ x: -74, y: 54, z: -190, scale: 2.1, tones: ['#ff86b3', '#fff3dd'] }, { x: 96, y: 70, z: -260, scale: 2.3, tones: ['#7be05f', '#ffe06a'] }],
    boats: [{ x: 84, z: -74, scale: 1.6, turn: 0.4, sail: '#ff5d8a' }, { x: 112, z: -128, scale: 1.8, turn: -0.5, sail: '#ffd23e' }],
    posts: [[-6.4, -9], [8.7, -4.6], [27, -28], [39, -70], [41, -100], [33, -124], [-9, -139], [24, -153.5]],
    places: [{ x: 0, z: 0, r: 56 }, { x: 22, z: -84, r: 40 }, { ...PIN, r: 44 }],
    forest: {
      seed: 1717, wide: 340, from: 40, to: -262, pink: 0.55, gold: 0.24, palms: 0.12,
      open: (x, z) => z > -152 && z < 16 && Math.abs(x - 6 - 10 * Math.sin((z / 134) * -3.1)) < 24 + (z < -40 && z > -90 ? 6 : 0),
      hand: [['pink', -18, -10, 1.25], ['bushPink', -12.5, -5, 1], ['bush', 13.5, -5, 1.05], ['gold', 23, -12, 1.2], ['pink', -10, -156, 1.4], ['pink', 6, -162, 1.5], ['green', 22, -164, 1.45], ['gold', 34, -158, 1.3], ['bushPink', 38, -132, 1.1], ['palm', 48, -112, 1.2]],
    },
  },
};
