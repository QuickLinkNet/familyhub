import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { cloudLevelCount } from '../src/features/games/arcade/cloudPuzzle.ts';
import { createGameKeeper, emptyRecord, hasNews, joinSave, mergeRecords, resumeLevel, splitSave, type GameRecord } from '../src/features/games/progress/gameKeeper.ts';
import { levelRecipes } from '../src/features/games/sternhafen/levels.ts';

const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
/** Wartet auf ein Ergebnis statt auf die Uhr, damit ein voller Rechner nichts verfälscht. */
async function until(done: () => boolean) {
  for (let tries = 0; !done() && tries < 400; tries += 1) await pause(5);
  assert.ok(done(), 'Darauf wurde vergeblich gewartet');
}
const range = (end: number) => Array.from({ length: end }, (_, level) => level);

function device(entries: Record<string, unknown> = {}) {
  const data = new Map(Object.entries(entries).map(([key, value]) => [key, JSON.stringify(value)]));
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, text: string) => { data.set(key, text); }, read: (key: string) => JSON.parse(data.get(key) ?? 'null') };
}

/** Verhält sich wie der Server: Geschafftes wächst nur, der neuere Spielstand zählt. */
function server(record: GameRecord = emptyRecord) {
  const box = { record, online: true, saves: 0 };
  const answer = async (work: () => void) => { await pause(1); if (!box.online) throw new Error('offline'); work(); return structuredClone(box.record); };
  return Object.assign(box, {
    load: () => answer(() => {}),
    save: (next: GameRecord) => answer(() => { box.saves += 1; box.record = mergeRecords(box.record, next); })
  });
}

const quick = { pauseMs: 5, retryMs: 10, patienceMs: 2000 };

test('merging never loses a level or a record and keeps the newer round', () => {
  const tablet = splitSave({ index: 26, solved: range(26), best: { small: 90 }, savedAt: 10 });
  const phone = splitSave({ index: 1, solved: [0, 40], best: { small: 20, large: 7 }, savedAt: 20 });
  for (const merged of [mergeRecords(tablet, phone), mergeRecords(phone, tablet)]) {
    assert.deepEqual(merged, { solved: [...range(26), 40], best: { small: 90, large: 7 }, state: { index: 1 }, savedAt: 20 });
  }
  assert.equal(hasNews(tablet, mergeRecords(tablet, phone)), false);
  assert.equal(hasNews(tablet, phone), true);
});

test('damaged saves become an empty record instead of an error', () => {
  for (const broken of [null, 'kaputt', 7, []]) assert.deepEqual(splitSave(broken), emptyRecord);
  assert.deepEqual(splitSave({ index: 3, solved: [2, 2, -1, 1.5, 'x', 0], best: { small: -3, large: 4 } }), { solved: [0, 2], best: { large: 4 }, state: { index: 3 }, savedAt: 1 });
});

test('opening a finished level leads to the next open one', () => {
  assert.equal(resumeLevel(0, range(27), 60), 27);
  assert.equal(resumeLevel(5, [0, 1], 60), 5);
  assert.equal(resumeLevel(59, range(60).filter(level => level !== 12), 60), 12);
  assert.equal(resumeLevel(59, range(60), 60), 59);
});

test('a save from before accounts moves to the server and shows up on a new device', async () => {
  const cloud = server();
  const old = { index: 26, solved: range(26), histories: { 26: [[1, 2]] }, usedTips: {} };
  const tablet = device({ shared: old });
  const keeper = createGameKeeper({ localKey: 'own', sharedKey: 'shared', storage: tablet, remote: cloud, ...quick });
  assert.deepEqual(await keeper.load(), { ...old, best: {}, savedAt: 1 });
  await until(() => cloud.saves > 0);
  assert.deepEqual(cloud.record.solved, range(26));
  assert.deepEqual(tablet.read('shared'), old);

  const phone = createGameKeeper({ localKey: 'own', sharedKey: 'shared', storage: device(), remote: cloud, ...quick });
  assert.deepEqual((await phone.load() as { solved: number[] }).solved, range(26));
});

test('an old round on another device cannot take levels away', async () => {
  const cloud = server(splitSave({ index: 30, solved: range(30), savedAt: 5000 }));
  const phone = device({ own: { index: 2, solved: [0, 1], savedAt: 10 } });
  const keeper = createGameKeeper({ localKey: 'own', storage: phone, remote: cloud, now: () => 6000, ...quick });
  assert.deepEqual(await keeper.load(), { index: 30, solved: range(30), best: {}, savedAt: 5000 });
  keeper.store({ index: 0, solved: [0] });
  assert.deepEqual(phone.read('own').solved, range(30));
  await until(() => cloud.saves > 0);
  assert.deepEqual(cloud.record, { solved: range(30), best: {}, state: { index: 0 }, savedAt: 6000 });
});

test('without a network the game goes on and catches up later', async () => {
  const cloud = server(splitSave({ index: 9, solved: range(9), savedAt: 100 }));
  cloud.online = false;
  const phone = device();
  const keeper = createGameKeeper({ localKey: 'own', storage: phone, remote: cloud, now: () => 200, ...quick });
  assert.deepEqual(await keeper.load(), joinSave(emptyRecord));
  keeper.store({ index: 0, solved: [0, 50] });
  await pause(30);
  assert.equal(cloud.saves, 0);
  assert.deepEqual(phone.read('own').solved, [0, 50]);
  cloud.online = true;
  keeper.flush();
  await until(() => phone.read('own').solved.length === 10);
  assert.deepEqual(cloud.record.solved, [...range(9), 50]);
  assert.deepEqual(phone.read('own').solved, [...range(9), 50]);
  keeper.close();
});

test('a silent server does not keep the game closed', async () => {
  const keeper = createGameKeeper({ localKey: 'own', storage: device({ own: { index: 4, savedAt: 3 } }), remote: { load: () => new Promise(() => {}), save: () => new Promise(() => {}) }, ...quick, patienceMs: 20 });
  assert.equal((await keeper.load() as { index?: number }).index, 4);
  keeper.close();
});

test('fast moves are sent together and closing sends the last one', async () => {
  const cloud = server();
  const keeper = createGameKeeper({ localKey: 'own', storage: device(), remote: cloud, ...quick, pauseMs: 60_000 });
  await keeper.load();
  for (const level of range(20)) keeper.store({ index: level, solved: range(level) });
  assert.equal(cloud.saves, 0);
  keeper.close();
  await until(() => cloud.saves > 0);
  assert.equal(cloud.saves, 1);
  assert.equal(cloud.record.state.index, 19);
});

test('two windows on one device keep each other’s levels', async () => {
  const tablet = device();
  const first = createGameKeeper({ localKey: 'own', storage: tablet, ...quick });
  const second = createGameKeeper({ localKey: 'own', storage: tablet, ...quick });
  await first.load(); await second.load();
  first.store({ index: 1, solved: [0] });
  second.store({ index: 8, solved: [7] });
  assert.deepEqual(tablet.read('own').solved, [0, 7]);
});

test('the server knows as many levels as the games have', () => {
  const service = readFileSync('api/services/GameProgressService.php', 'utf8');
  const levels = Object.fromEntries([...service.matchAll(/'(\w+)' => (\d+)[,\]]/g)].map(([, game, count]) => [game, Number(count)]));
  assert.deepEqual(levels, { sternhafen: levelRecipes.length, wolkenwerft: cloudLevelCount, zahlenfunken: 0, golf: 0 });
});
