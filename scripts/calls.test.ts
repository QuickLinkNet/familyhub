import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCallCenter, type CallState } from '../src/features/calls/engine/callCenter.ts';
import type { CallLinkEvents, Switches } from '../src/features/calls/engine/callLink.ts';
import type { CallMedia } from '../src/features/calls/engine/callMedia.ts';
import type { CallPerson, CallSignal, CallView } from '../src/features/calls/types/call.ts';
import { answerFor } from '../src/features/calls/utils/appShell.ts';
import { callFarewell } from '../src/features/calls/utils/callText.ts';

const kim: CallPerson = { id: 'kim', name: 'Mama', callName: 'Mama', color: '#9B7AA6', isChild: false, photoId: null };
const sam: CallPerson = { ...kim, id: 'sam', name: 'Sam', callName: null, isChild: true };
const view = (change: Partial<CallView> = {}): CallView => ({ id: 'c1', status: 'ringing', outcome: null, person: kim, isHere: true, hasRung: false, signals: [], ...change });
const offer: CallSignal = { type: 'offer', sdp: 'v=0 offer' };
const settle = () => new Promise<void>(resolve => { setTimeout(resolve, 0); });

/** Eine Zentrale mit Server, Mikrofon und Leitung aus Pappe. */
function desk({ blocked = false, wish = true, relay = true } = {}) {
  const log: string[] = [];
  const track = (kind: string) => ({ kind, enabled: true, stop: () => log.push(`stop ${kind}`) }) as unknown as MediaStreamTrack;
  const world = {
    log, clock: 1_000_000, blocked, wish, incoming: null as CallView | null, shown: view(), offline: false, refuse: null as string | null,
    events: null as CallLinkEvents | null, received: [] as CallSignal[], switches: null as Switches | null, sent: [] as CallSignal[],
  };
  const reply = async <T>(name: string, value: T) => { log.push(name); if (world.offline) throw new Error('offline'); if (world.refuse) throw { refused: world.refuse }; return value; };
  const center = createCallCenter({
    device: 'tab', now: () => world.clock,
    api: {
      incoming: async () => world.incoming,
      start: () => reply('start', view()),
      show: (_id, _device, after) => reply(`show ${after}`, world.shown),
      accept: () => reply('accept', world.shown),
      signal: async (_id, _device, signals) => { await reply('signal', undefined); world.sent.push(...signals); },
      remind: () => reply('remind', { reached: 1 }),
      end: async (_id, _device, failed) => { log.push(failed ? 'end failed' : 'end'); },
      relay: async id => { log.push(`access ${id}`); if (!relay) throw new Error('offline'); return [{ urls: 'turn:turn.example.org' }]; },
    },
    openMedia: async camera => {
      if (world.blocked) return 'denied';
      const video = camera ? track('video') : null;
      const tracks = [track('audio'), ...(video ? [video] : [])];
      return { audio: tracks[0], video, stream: { addTrack: () => undefined, removeTrack: () => undefined } } as unknown as CallMedia;
    },
    openCamera: async facing => { log.push(`camera ${facing}`); return track('video'); },
    closeMedia: media => { if (media) log.push('media off'); },
    createLink: (_media, servers, events) => {
      log.push(`relay ${servers.length}`);
      world.events = events;
      return { offer: async () => events.send([offer]), receive: async signal => { world.received.push(signal); }, setVideo: async next => { log.push(next ? 'video on' : 'video off'); }, setSwitches: next => { world.switches = next; }, close: () => log.push('link off') };
    },
    tones: { ring: kind => log.push(`ring ${kind}`), cue: kind => log.push(`cue ${kind}`), stop: () => undefined },
    refusal: error => (error as { refused?: string }).refused ?? null,
    cameraWish: { get: () => world.wish, set: on => { world.wish = on; } },
  });
  const is = (phase: CallState['phase'], ending: string | null = null) => { assert.equal(center.get().phase, phase); assert.equal(center.get().ending?.kind ?? null, ending); };
  return { center, world, is };
}

test('Anrufen: klingeln, verbinden, sprechen, auflegen', async () => {
  const { center, world, is } = desk();
  center.call(kim); is('opening'); await settle(); is('ringing');
  assert.deepEqual(world.sent, [offer]);
  assert.ok(world.log.includes('ring outgoing') && world.log.includes('remind'));
  world.shown = view({ hasRung: true }); await center.sync();
  assert.equal(center.get().hasRung, true); assert.equal(center.get().isNotified, true);
  world.shown = view({ status: 'active', signals: [{ id: 7, type: 'answer', sdp: 'v=0' }] });
  await Promise.all([center.sync(), center.sync()]); is('connecting');
  assert.equal(world.received.length, 1, 'Dieselbe Meldung zählt nur einmal.');
  await center.sync(); assert.ok(world.log.includes('show 7'));
  world.events?.onConnected(); is('talking');
  assert.equal(center.get().since, world.clock);
  world.events?.onShaky(); assert.equal(center.get().isShaky, true);
  world.events?.onConnected(); assert.equal(center.get().isShaky, false);
  center.hangUp(); is('idle');
  assert.deepEqual(world.log.slice(-4), ['end', 'cue over', 'link off', 'media off']);
});

test('Rangehen: nur einmal klingeln, Verbindungsdaten übernehmen, der andere legt auf', async () => {
  const { center, world, is } = desk();
  await center.watch(); is('idle');
  world.incoming = view({ person: sam, isHere: false }); await center.watch(); await center.watch(); is('incoming');
  assert.equal(world.log.filter(line => line === 'ring incoming').length, 1);
  world.shown = view({ status: 'active', person: sam, signals: [{ id: 1, ...offer }] });
  center.answer(); await settle(); is('connecting');
  assert.equal(world.received.length, 1);
  world.events?.onConnected(); world.events?.onSwitches({ mic: true, camera: true });
  assert.equal(center.get().other.camera, true);
  world.events?.onBye(); is('over', 'finished');
  center.dismiss(); is('idle');
  await center.watch(); is('idle');
});

test('„Annehmen“ in der Meldung der Android-App geht ran, sobald es hier klingelt', async () => {
  const { center, world, is } = desk();
  const answer = answerFor(center);
  assert.equal(answer(), false); is('idle');
  world.incoming = view({ person: sam, isHere: false }); await center.watch();
  world.shown = view({ status: 'active', person: sam });
  assert.equal(answer(), true); await settle(); is('connecting');
  assert.equal(answer(), false);
});

test('Woanders angenommen oder abgelehnt: hier hört es einfach auf', async () => {
  for (const shown of [view({ status: 'active', isHere: false }), view({ status: 'ended', outcome: 'declined', isHere: false }), view({ status: 'ended', outcome: 'answered', isHere: false })]) {
    const { center, world, is } = desk();
    world.incoming = view({ person: sam }); await center.watch(); world.shown = shown; await center.sync(); is('idle');
  }
});

test('Niemand geht ran: nach 45 Sekunden ist Schluss, mit Nachrichten unterwegs', async () => {
  const { center, world, is } = desk();
  center.call(kim); await settle();
  for (let second = 0; second < 44; second += 2) { world.clock += 2000; await center.sync(); }
  is('ringing');
  assert.equal(world.log.filter(line => line === 'remind').length, 4);
  world.clock += 3000; await center.sync(); is('over', 'missed');
  assert.ok(world.log.includes('end') && world.log.includes('media off'));

  const other = desk();
  other.world.incoming = view({ person: sam }); await other.center.watch(); other.world.shown = view({ status: 'ended', outcome: 'missed' }); await other.center.sync();
  other.is('over', 'missed'); assert.equal(other.center.get().isOutgoing, false);
});

test('Mikrofon gesperrt: Anrufen erklärt es, beim Rangehen klingelt es weiter', async () => {
  const { center, world, is } = desk({ blocked: true });
  center.call(kim); await settle(); is('over', 'blocked');
  assert.ok(!world.log.includes('start'));
  world.incoming = view({ person: sam }); await center.watch(); center.answer(); await settle(); is('incoming');
  assert.equal(center.get().problem, 'denied');
  world.blocked = false; world.shown = view({ status: 'active' }); center.answer(); await settle(); is('connecting');
});

test('Besetzt, kein Netz und Geräte, die sich nicht finden', async () => {
  const busy = desk(); busy.world.refuse = 'Mama telefoniert gerade.'; busy.center.call(kim); await settle(); busy.is('over', 'refused');
  const off = desk(); off.world.offline = true; off.center.call(kim); await settle(); off.is('over', 'offline');

  const { center, world, is } = desk();
  center.call(kim); await settle(); world.offline = true; await center.sync(); is('ringing');
  world.offline = false; world.shown = view({ status: 'active' }); await center.sync(); is('connecting');
  world.clock += 26_000; await center.sync(); is('over', 'unreachable');
  assert.ok(world.log.includes('end failed'));

});

test('Netzwechsel: kurz weg ist kein Abschied, nach einer halben Minute schon', async () => {
  const { center, world, is } = desk();
  center.call(kim); await settle(); world.shown = view({ status: 'active' }); await center.sync(); world.events?.onConnected(); is('talking');
  world.events?.onShaky(); world.clock += 20_000; world.offline = true; await center.sync(); is('talking'); assert.equal(center.get().isShaky, true);
  world.offline = false; world.events?.onConnected(); world.clock += 60_000; await center.sync(); is('talking'); assert.equal(center.get().isShaky, false);
  world.events?.onShaky(); world.clock += 20_000; world.events?.onShaky(); await center.sync(); is('talking');
  world.clock += 11_000; await center.sync(); is('over', 'lost');
});

test('Mit Vermittler geht es unterwegs, ohne ihn nur im selben WLAN', async () => {
  const near = desk({ relay: false }); near.center.call(kim); await settle(); near.is('ringing');
  assert.ok(near.world.log.includes('relay 0') && near.center.get().isLocalOnly);
  near.world.shown = view({ status: 'active' }); await near.center.sync(); near.world.clock += 26_000; await near.center.sync(); near.is('over', 'unreachable');
  assert.match(callFarewell(near.center.get()).note ?? '', /selben WLAN/);
  const far = desk(); far.world.incoming = view({ person: sam }); await far.center.watch(); far.world.shown = view({ status: 'active' }); far.center.answer(); await settle(); far.is('connecting');
  assert.ok(far.world.log.includes('relay 1') && !far.center.get().isLocalOnly);
  far.world.clock += 26_000; await far.center.sync(); assert.match(callFarewell(far.center.get()).note ?? '', /Netz gerade zu schwach/);
});

test('Der Zugang zum Vermittler wird erst geholt, wenn wirklich telefoniert wird', async () => {
  const accesses = (world: ReturnType<typeof desk>['world']) => world.log.filter(line => line.startsWith('access'));
  const near = desk({ blocked: true }); near.world.incoming = view({ person: sam }); await near.center.watch(); await settle(); near.is('incoming');
  assert.deepEqual(accesses(near.world), [], 'Klingeln allein verbraucht nichts.');
  near.center.answer(); await settle(); near.is('incoming'); near.world.blocked = false; near.world.shown = view({ status: 'active' });
  near.center.answer(); await settle(); near.is('connecting');
  assert.deepEqual(accesses(near.world), ['access c1'], 'Auch beim zweiten Versuch nur ein Zugang.');
  const far = desk({ blocked: true }); far.center.call(kim); await settle(); far.is('over', 'blocked');
  assert.deepEqual(accesses(far.world), [], 'Ohne Mikrofon kein Anruf und kein Zugang.');
});

test('Ohne Netz warten die Verbindungsdaten, bis es wieder da ist', async () => {
  const { center, world } = desk();
  center.call(kim); await settle(); world.sent.length = 0;
  world.offline = true; world.events?.send([offer]); await settle(); assert.equal(world.sent.length, 0);
  world.offline = false; await new Promise(resolve => { setTimeout(resolve, 1100); }); assert.deepEqual(world.sent, [offer]);
});

test('Aufgelegt, während das Mikrofon noch angeht: nichts bleibt an', async () => {
  const { center, world, is } = desk();
  center.call(kim); center.hangUp(); is('idle'); await settle(); is('idle');
  assert.ok(world.log.includes('media off') && !world.log.includes('start'));
});

test('Kamera und Mikrofon: der Wunsch bleibt je Gerät, beim Ausschalten geht die Kamera wirklich aus', async () => {
  const { center, world } = desk();
  world.incoming = view({ person: sam }); await center.watch();
  center.toggleCamera(); assert.equal(world.wish, false); assert.equal(center.get().own.camera, false);
  world.shown = view({ status: 'active' }); center.answer(); await settle();
  assert.deepEqual(world.switches, { mic: true, camera: false });
  center.toggleCamera(); await settle(); assert.deepEqual(world.switches, { mic: true, camera: true });
  center.flipCamera(); await settle(); assert.ok(world.log.includes('camera environment'));
  center.toggleCamera(); await settle(); assert.equal(world.log.at(-1), 'video off'); assert.ok(world.log.includes('stop video'));
  center.toggleMic(); assert.deepEqual(world.switches, { mic: false, camera: false });
});
