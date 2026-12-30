import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

/** Führt den Nachrichten-Teil des Service Workers mit Attrappen aus. `windows`: offene Fenster der App. */
function worker(windows = []) {
  const handlers = {}; const shown = []; const opened = []; const timers = [];
  const self = {
    location: { origin: 'https://example.org' },
    addEventListener: (name, handler) => { handlers[name] = handler; },
    clients: { matchAll: async () => windows, openWindow: async url => opened.push(url) },
    registration: {
      scope: 'https://example.org/',
      showNotification: async (title, options) => { shown.splice(0, shown.length, ...shown.filter(notice => notice.tag !== options.tag), { title, ...options, close() { shown.splice(shown.indexOf(this), 1); } }); },
      getNotifications: async ({ tag }) => shown.filter(notice => notice.tag === tag),
    },
  };
  vm.runInNewContext(readFileSync('public/notification-events.js', 'utf8'), { self, URL, Date, setTimeout: resolve => timers.push(resolve) });
  const fire = (name, event) => { const work = []; handlers[name]({ ...event, waitUntil: promise => work.push(promise) }); return Promise.all(work); };
  const push = payload => { const done = fire('push', { data: { json: () => payload } }); return new Promise(resolve => { setImmediate(() => resolve({ done })); }); };
  return { shown, opened, timers, push, click: notification => fire('notificationclick', { notification }) };
}
const open = (visibilityState = 'visible') => { const steps = []; return { url: 'https://example.org/games', visibilityState, steps, navigate: async url => { steps.push(url); }, focus: async () => { steps.push('focus'); } }; };
const ring = { kind: 'call', tag: 'familyhub-call', title: 'Sam ruft an', body: 'Tippe hier', href: '/calls' };

test('Ein Anruf klingelt am geschlossenen Handy und hört von selbst auf', async () => {
  const phone = worker();
  const { done } = await phone.push(ring);
  const [notice] = phone.shown;
  assert.ok(notice.requireInteraction && notice.renotify && !notice.silent && notice.vibrate.length === 5);
  phone.timers[0](); await done;
  assert.equal(phone.shown.length, 0);
});

test('Der verpasste Anruf ersetzt das Klingeln und bleibt stehen', async () => {
  const phone = worker();
  const { done } = await phone.push(ring);
  await new Promise(resolve => { setTimeout(resolve, 5); });
  await phone.push({ ...ring, kind: 'missed-call', title: 'Verpasster Anruf' });
  phone.timers[0](); await done;
  assert.deepEqual(phone.shown.map(notice => notice.title), ['Verpasster Anruf']);
  assert.equal(phone.shown[0].requireInteraction, undefined);
  await phone.click({ data: phone.shown[0].data, close() { /* zu */ } });
  assert.deepEqual(phone.opened, ['https://example.org/calls']);
});

test('Ist die App offen, klingelt sie selbst, und ein Tipp lädt kein Spiel neu', async () => {
  const window = open(); const phone = worker([window]);
  await phone.push(ring);
  assert.ok(phone.shown[0].silent && !phone.shown[0].renotify && !phone.shown[0].vibrate);
  await phone.click({ data: phone.shown[0].data, close() { /* zu */ } });
  assert.deepEqual(window.steps, ['focus']);
  const hidden = worker([open('hidden')]); await hidden.push(ring);
  assert.equal(hidden.shown[0].silent, false);
});

test('Erinnerungen bleiben, wie sie waren, fremde Adressen öffnen die Startseite', async () => {
  const window = open(); const phone = worker([window]);
  await phone.push({ title: 'Müll rausbringen', body: 'Heute', href: '/household' });
  const [notice] = phone.shown;
  assert.equal(notice.tag, 'familyhub-reminders'); assert.equal(notice.requireInteraction, undefined); assert.equal(phone.timers.length, 0);
  await phone.click({ data: notice.data, close() { /* zu */ } });
  await phone.click({ data: { href: 'https://evil.example/' }, close() { /* zu */ } });
  assert.deepEqual(window.steps, ['https://example.org/household', 'focus', 'https://example.org/', 'focus']);
});
