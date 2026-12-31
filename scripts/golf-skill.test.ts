import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { COURSES, WINDS } from './golfCourses.ts';
import { TEE } from '../src/features/games/golf/model/course.ts';
import { countFeat, featOf, FEATS } from '../src/features/games/golf/model/feats.ts';
import type { FeatId, Tried } from '../src/features/games/golf/model/feats.ts';
import type { Flight, Point } from '../src/features/games/golf/model/flight.ts';
import { PuttState } from '../src/features/games/golf/model/puttState.ts';
import { ShotState } from '../src/features/games/golf/model/shotState.ts';
import type { Stroke } from '../src/features/games/golf/model/stroke.ts';
import { reactionTo, tipFor } from '../src/features/games/golf/model/tips.ts';
import { count, emptyTally } from '../src/features/games/golf/play/tally.ts';

const { riesenmuehle: mill, muehlenbucht: bay } = COURSES, { pin } = bay.hole, quiet = { bold: null, safe: null };
const away = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
const end = ({ path, land }: Flight) => ({ x: path[land][0], z: path[land][2] });
const real = (s: ShotState | PuttState) => s.hit(s.stroke(0, 0));

test('Ohne Zielhilfe zeigt der Bogen Windstille, geschlagen wird im echten Wind', () => {
  for (const wind of WINDS) {
    const bare = new ShotState(mill, TEE, wind, 4, false), calm = new ShotState(mill, TEE, { x: 0, z: 0 }, 4), { pin: flag } = mill.hole;
    bare.aimAt(flag.x, flag.z); calm.aimAt(flag.x, flag.z);
    assert.deepEqual(bare.flight.path, calm.flight.path);
    const drift = bare.drift()!, moved = away(end(real(bare)), bare.target);
    assert.ok(moved > 1 && Math.abs(Math.hypot(drift.side, drift.along) - moved) < 0.5, `${moved}`);
    // Vorhalten hilft: genau entgegen dem Wind gezielt landet der Ball viel näher am Ziel
    const { aim } = bare.shot, goal = { ...bare.target };
    bare.aimAt(goal.x - drift.side * Math.cos(aim) - drift.along * Math.sin(aim), goal.z - drift.side * Math.sin(aim) + drift.along * Math.cos(aim));
    assert.ok(away(end(real(bare)), goal) < moved * 0.35);
  }
});

test('Umschalten beim Zielen: das Ziel bleibt, verraten wird nichts', () => {
  const state = new ShotState(mill, TEE, WINDS[1], 4), { pin: flag } = mill.hole;
  state.aimAt(flag.x, flag.z);
  assert.equal(state.drift(), null);
  const { target, shot: { aim } } = state;
  state.help(false);
  assert.ok(away(state.target, target) < 0.5 && Math.abs(state.shot.aim - aim) > 0.005);
  state.help(true);
  assert.ok(away(state.target, target) < 0.5 && Math.abs(state.shot.aim - aim) < 0.002);
});

test('Helfer Windstille: dann stimmt der Bogen auch ohne Zielhilfe', () => {
  const state = new ShotState(mill, TEE, WINDS[2], 4, false);
  state.aimAt(mill.hole.pin.x, mill.hole.pin.z);
  state.setItem('windstille');
  assert.ok(Math.hypot(...Object.values(state.drift()!)) < 1e-6);
});

test('Putten ohne Zielhilfe: gerade Linie bis zum Ziel, das Gefälle zieht erst beim Rollen', () => {
  const from = { x: pin.x + 5, z: pin.z + 3 }, putt = new PuttState(bay, from, 4, false), [a, b] = [putt.flight.path[0], putt.flight.path.at(-1)!];
  for (const [x, , z] of putt.flight.path) assert.ok(Math.abs((x - a[0]) * (b[2] - a[2]) - (z - a[2]) * (b[0] - a[0])) < 1e-3);
  assert.match(putt.label.reach, /^rollt \d/);
  assert.ok(!putt.flight.holed && putt.flight.carry > away(from, pin) && putt.flight.carry < away(from, pin) + 1);
  putt.aimAt(pin.x + 1, pin.z - 0.4);
  assert.ok(away(putt.target, { x: pin.x + 1, z: pin.z - 0.4 }) < 0.15);
  const { side, along } = putt.drift()!;
  assert.ok(Math.hypot(side, along) > 0.2, 'hier gibt es Gefälle');
  putt.help(true);
  assert.ok(putt.flight.holed && putt.drift() === null);
});

test('Das Tierchen nennt ohne Zielhilfe die Richtung und danach das Maß', () => {
  const state = new ShotState(mill, TEE, WINDS[0], 4, false), { pin: flag } = mill.hole;
  state.aimAt(flag.x, flag.z);
  const said = Array.from({ length: 4 }, (_, n) => tipFor(mill, state, WINDS[0], quiet, n)).join(' ');
  assert.match(said, /nach rechts\. Ziel weiter links!/);
  assert.match(said, /Gegenwind! Nimm etwas mehr Kraft\.|Rückenwind! Nimm etwas weniger Kraft\./);
  assert.doesNotMatch(said, /\d/);
  const lie = { kind: 'lie', title: 'Auf dem Grün', text: '' } as const, { side } = state.drift()!;
  assert.match(reactionTo(lie, real(state), false, 9, 0, state.drift()).text, side > 0 ? /schob .* m nach rechts|mehr|gekostet/ : /links|mehr|gekostet/);
  assert.equal(reactionTo(lie, real(state), false, 9, 0, null).text, reactionTo(lie, real(state), false, 9, 0).text);
  assert.doesNotMatch(reactionTo({ ...lie, kind: 'holed' }, real(state), false, 0, 0, state.drift()).text, /Wind/);
});

const line = (...points: [number, number][]) => points.map(([x, z]): Point => [x, 5, z]);
const tried = (more: Partial<Tried>, flight: Partial<Flight> = {}): Tried => ({
  putting: false, strokes: 2, from: { x: 0, z: 0 }, pin: { x: 0, z: -60 }, lie: 'fairway', ...more,
  flight: { path: line([0, 0], [0, -55], [0, -60]), land: 1, bounces: [], rest: { x: 0, y: 5, z: -60, ground: 'green' }, carry: 55, apex: 20, holed: true, ...flight },
});
const rest = (z: number, ground: 'green' | 'fairway' = 'green') => ({ holed: false, rest: { x: 0, y: 5, z, ground } });

test('Kunststücke: jedes wird erkannt, das größte zählt', () => {
  const cases: [FeatId | null, Tried][] = [
    ['ace', tried({ strokes: 1 })], ['chip', tried({})],
    ['back', tried({}, { path: line([0, 0], [0, -62], [0, -64], [0, -60]) })],
    ['monster', tried({ putting: true, from: { x: 0, z: -45 } })], ['putt', tried({ putting: true, from: { x: 0, z: -50 } })],
    [null, tried({ putting: true, from: { x: 0, z: -55 } })], [null, tried({ putting: true, from: { x: 0, z: -45 } }, rest(-59.8))],
    ['close', tried({}, rest(-59.4))], [null, tried({}, rest(-58))], [null, tried({ from: { x: 0, z: -40 } }, rest(-59.4))],
    ['sand', tried({ lie: 'bunker', from: { x: 0, z: -40 } }, rest(-57))], [null, tried({ lie: 'bunker', from: { x: 0, z: -40 } }, rest(-50))],
    ['bank', tried({}, { ...rest(-50), tree: true })], ['bank', tried({}, { ...rest(-50), hit: true })], [null, tried({}, { ...rest(-30, 'fairway'), hit: true })],
  ];
  for (const [want, given] of cases) assert.equal(featOf(given), want, JSON.stringify([want, given.from, given.flight.rest]));
  assert.deepEqual(countFeat(countFeat(countFeat({}, 'sand'), null), 'sand'), { sand: 2 });
});

test('Bilanz: ohne Zielhilfe zählt nur, wenn jeder Schlag so war', () => {
  const { flight } = tried({}), run = (...bare: boolean[]) => bare.reduce((t, b) => count(t, { stroke: { boost: '' } as Stroke, flight, grade: 'good', putting: false, run: 0, bare: b, feat: b ? 'close' : null }), emptyTally());
  assert.deepEqual([run().bare, run(true, true).bare, run(true, false, true).bare, run(false, true).bare], [0, 1, 0, 0]);
  assert.deepEqual(run(true, false, true).feats, { close: 2 });
});

test('Namen und Münzen der Kunststücke stehen genauso auf dem Server', () => {
  const php = readFileSync(new URL('../api/services/GolfFeats.php', import.meta.url), 'utf8');
  for (const [id, { name, coins }] of Object.entries(FEATS)) assert.ok(php.includes(`'${id}' => ['${name}', ${coins}],`), id);
  assert.equal(php.match(/^ {8}'\w+' => \['/gm)!.length, Object.keys(FEATS).length);
});
