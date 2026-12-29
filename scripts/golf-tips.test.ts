import assert from 'node:assert/strict';
import test from 'node:test';
import { COURSES } from './golfCourses.ts';
import { FULL, START } from '../src/features/games/golf/model/boost.ts';
import type { Advice } from '../src/features/games/golf/model/caddie.ts';
import { TEE } from '../src/features/games/golf/model/course.ts';
import { PuttState } from '../src/features/games/golf/model/puttState.ts';
import { ShotState } from '../src/features/games/golf/model/shotState.ts';
import { reactionTo, tipFor } from '../src/features/games/golf/model/tips.ts';

const bay = COURSES.muehlenbucht, { pin } = bay.hole, calm = { x: 0, z: 0 }, quiet: Advice = { bold: null, safe: null };
const shot = (wind = calm, charge = START) => { const s = new ShotState(bay, TEE, wind, charge); s.aimAt(pin.x, pin.z); return s; };
/** Alles, was das Tierchen in dieser Lage nacheinander sagt. */
const all = (state: ShotState | PuttState, wind = calm, advice = quiet) => new Set(Array.from({ length: 12 }, (_, n) => tipFor(bay, state, wind, advice, n)));
/** Windrichtung, gemessen an der Schlagrichtung: 0 schiebt nach vorn, ein Viertel nach rechts. */
const blow = (aim: number, quarter: number, force = 5) => ({ x: Math.sin(aim + quarter * Math.PI / 2) * force, z: -Math.cos(aim + quarter * Math.PI / 2) * force });

test('Wind: das Tierchen nennt die Seite, nach der der Ball wirklich abtreibt', () => {
  const { aim } = shot().shot, still = shot().flight.path.at(-1)!;
  for (const [quarter, word] of [[1, 'nach rechts'], [-1, 'nach links']] as const) {
    const wind = blow(aim, quarter), state = shot(wind);
    state.turn(aim - state.shot.aim); state.setPower(shot().shot.power);
    const side = (state.flight.path.at(-1)![0] - still[0]) * Math.cos(aim) + (state.flight.path.at(-1)![2] - still[2]) * Math.sin(aim);
    assert.ok(Math.sign(side) === quarter, `${word}: ${side}`);
    assert.ok([...all(state, wind)].some((line) => line.includes(word)), word);
  }
  assert.ok(all(shot(blow(aim, 0)), blow(aim, 0)).has('Rückenwind! Heute fliegt er weiter.'));
  assert.ok(all(shot(blow(aim, 2)), blow(aim, 2)).has('Gegenwind! Der kostet ein paar Meter.'));
  assert.ok(![...all(shot())].some((line) => /wind/i.test(line)), 'ohne Wind kein Wort davon');
});

test('Tipps passen zur Lage: Spezialschlag, voller Turbo, sicher oder mutig', () => {
  const spot = { x: 0, z: -100 };
  assert.equal(tipFor(bay, shot(), calm, { bold: spot, safe: spot, boost: 'cobra' }, 0), 'Mit Cobra kommst du weiter!');
  assert.ok(all(shot(calm, FULL)).has('Dein Turbo ist voll. Zeig, was du kannst!') && !all(shot()).has('Dein Turbo ist voll. Zeig, was du kannst!'));
  assert.ok(all(shot(), calm, { bold: spot, safe: spot }).has('Sicher oder mutig? Du entscheidest!'));
});

test('Putten: kurz vor dem Loch wird angefeuert, bergauf und bergab stimmen', () => {
  assert.ok(all(new PuttState(bay, { x: pin.x + 1, z: pin.z }, START)).has('Den schaffst du!'));
  let seen = 0;
  for (let i = 0; i < 24; i++) {
    const from = { x: pin.x + Math.cos(i) * 8, z: pin.z + Math.sin(i) * 8 }, up = bay.height(pin.x, pin.z) - bay.height(from.x, from.z), lines = [...all(new PuttState(bay, from, START))];
    assert.equal(lines.some((line) => line.includes('bergauf')), up > 0.18); assert.equal(lines.some((line) => line.includes('Bergab')), up < -0.18);
    seen += lines.length;
  }
  assert.ok(seen > 48);
});

test('Danach: Freude über gute Schläge, Mitleid bei Wasser und Sand', () => {
  const lying = (ground: 'water' | 'green' | 'bunker' | 'fairway' | 'rough') => ({ ...shot().flight, rest: { x: 0, y: 0, z: 0, ground } }), at = { kind: 'lie', title: '', text: '' } as const;
  assert.equal(reactionTo({ ...at, kind: 'holed' }, lying('green'), true, 0, 0).feeling, 'joy');
  assert.equal(reactionTo(at, lying('water'), false, 60, 0).feeling, 'sad');
  assert.equal(reactionTo(at, lying('bunker'), false, 30, 0).feeling, 'sad');
  assert.equal(reactionTo(at, lying('green'), false, 9, 0).feeling, 'joy');
  assert.equal(reactionTo(at, lying('rough'), false, 40, 0).feeling, 'calm');
  assert.equal(reactionTo(at, lying('green'), true, 1, 0).text, 'Knapp! Den machst du jetzt rein.');
});

test('Kein Satz ist zu lang für die Sprechblase', () => {
  const spot = { x: 0, z: 0 }, states = [shot(), shot(calm, FULL), new PuttState(bay, { x: pin.x + 12, z: pin.z }, START)];
  for (const s of states) for (const wind of [calm, { x: 5, z: 5 }, { x: -5, z: -5 }]) for (const line of all(s, wind, { bold: spot, safe: spot })) assert.ok(line.length <= 46, line);
});
