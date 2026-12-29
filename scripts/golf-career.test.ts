import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { holeLines } from './golfServerLines.mjs';
import { CareerStore } from '../src/features/games/golf/career/careerStore.ts';
import type { Career, CareerEvent, CareerRemote } from '../src/features/games/golf/career/careerStore.ts';
import { dressed, petOf, PIECES, SLOTS } from '../src/features/games/golf/golfer/wardrobe.ts';
import { BOOSTS, FULL, START } from '../src/features/games/golf/model/boost.ts';
import { EMOTE_IDS } from '../src/features/games/golf/model/emotes.ts';
import { ITEM_IDS } from '../src/features/games/golf/model/items.ts';
import { LIMIT } from '../src/features/games/golf/model/legs.ts';
import { OUT } from '../src/features/games/golf/model/stroke.ts';
import { COMBO_COINS } from '../src/features/games/golf/play/streaks.ts';

const php = (name: string) => readFileSync(new URL(`../api/services/${name}.php`, import.meta.url), 'utf8').replaceAll('\r', '');
const quoted = (list: string[]) => `[${list.map((id) => `'${id}'`).join(', ')}]`;

test('Server und Spiel kennen dieselben Bahnen, Schläge, Helfer, Grüße und Kleider', () => {
  const holes = php('GolfHoles'), rules = php('GolfRules'), catalog = php('GolfCatalog');
  for (const line of holeLines()) assert.ok(holes.includes(line), line);
  assert.ok(holes.includes(`LIMIT = ${LIMIT};`) && holes.includes(`OUT = ${OUT};`));
  assert.ok(rules.includes(`BOOSTS = ${quoted(['', ...BOOSTS.filter(Boolean)])}`), 'Turbo');
  assert.ok(rules.includes(`CHARGE = ${START};`) && rules.includes(`FULL = ${FULL};`), 'Ladung');
  assert.ok(php('GolfCareerService').includes(`COMBO_COINS = ${COMBO_COINS};`), 'Serie');
  assert.ok(catalog.includes(`ITEMS = ${quoted(ITEM_IDS)}`), 'Helfer');
  assert.ok(rules.includes(`EMOTES = ${quoted(EMOTE_IDS)}`), 'Grüße');
  assert.ok(catalog.includes(`SLOTS = ${quoted(Object.keys(SLOTS))}`), 'Plätze');
  assert.deepEqual([...catalog.matchAll(/^\s+'([a-z]+)' => \['(hat|outfit|trail|swing|joy|pet)', \d+\]/gm)].map(([, id, slot]) => [id, slot]), Object.entries(PIECES).map(([id, { slot }]) => [id, slot]));
});

test('Schwung, Siegerpose und Tierchen: ohne Kauf gibt es für alle die einfachen', () => {
  const plain = dressed('lina', {}), fancy = dressed('lina', { swing: 'wirbel', joy: 'disco', hat: 'krone' });
  assert.deepEqual([plain.swing, plain.joy, petOf({}), petOf({ pet: 'drache' })], [undefined, undefined, 'igel', 'drache']);
  assert.deepEqual([fancy.swing, fancy.joy, fancy.hat], ['wirbel', 'disco', 'crown']);
  assert.notEqual(plain.key, fancy.key, 'andere Bewegungen, andere Figur');
});

const career = (more: Partial<Career> = {}): Career => ({ coins: 50, items: { saft: 2 }, owned: [], worn: {}, shop: [], tasks: [], earned: [], ...more });
/** Server zum Anfassen: zählt, was ankommt, und lässt sich abschalten. */
function server() {
  const got: CareerEvent[] = [], box = { online: true, refuse: false, items: 2 };
  const remote: CareerRemote = {
    load: async () => { if (!box.online) throw new Error('weg'); return career({ items: { saft: box.items } }); },
    send: async (events) => {
      if (!box.online) throw new Error('weg');
      if (box.refuse) return 'refused';
      got.push(...events); box.items -= events.filter((e) => e.type === 'item').length;
      return { ...career({ items: { saft: box.items } }), news: [{ text: 'Bahn gespielt', coins: 10 }] };
    },
    buy: async () => career({ coins: 1 }), wear: async () => career(),
  };
  const kept = new Map<string, string>(), shelf = { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, text: string) => { kept.set(key, text); } };
  return { got, box, open: () => new CareerStore('alex', remote, shelf) };
}
const round = (key: string): CareerEvent => ({ key, type: 'round' });

test('Helfer benutzt: sofort weniger im Beutel, der Server zieht genau einen ab', async () => {
  const { open, got } = server(), store = open();
  await store.load();
  store.spend('saft');
  assert.equal(store.count('saft'), 1);
  await store.flush(); await new Promise((go) => setTimeout(go));
  assert.deepEqual([store.count('saft'), got.length], [1, 1]);
  store.close();
});

test('ohne Netz sammelt das Gerät, auch über einen Neustart, und meldet nichts doppelt', async () => {
  const { open, got, box } = server(), store = open();
  await store.load();
  box.online = false;
  store.report(round('runde-1')); store.report(round('runde-1')); store.spend('saft');
  await store.flush(); store.close();
  assert.equal(got.length, 0);
  box.online = true;
  const later = open();
  await later.load();
  assert.deepEqual(got.map((e) => e.type), ['round', 'item']);
  assert.equal(later.count('saft'), 1);
  assert.equal(later.snapshot().news.length, 1);
  later.read();
  assert.equal(later.snapshot().news.length, 0);
  later.close();
});

test('lehnt der Server etwas ab, blockiert es nicht alles Weitere', async () => {
  const { open, got, box } = server(), store = open();
  await store.load();
  box.refuse = true; store.report(round('kaputt')); await store.flush(); await new Promise((go) => setTimeout(go));
  box.refuse = false; store.report(round('heil')); await store.flush(); await new Promise((go) => setTimeout(go));
  assert.deepEqual(got.map((e) => e.key), ['heil']);
  store.close();
});
