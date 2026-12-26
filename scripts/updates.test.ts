import assert from 'node:assert/strict';
import test from 'node:test';
import { mayReload } from '../src/app/updates/mayReload.ts';

const minute = 60_000;
const now = 1_000 * minute;

test('Update: Frisch geöffnet oder zurückgeholt lädt die App sofort neu', () => {
  assert.equal(mayReload({ busy: false, touchedAt: 0, shownAt: now, now }), true);
  assert.equal(mayReload({ busy: false, touchedAt: now - 5 * minute, shownAt: now - minute, now }), true);
});

test('Update: Wer gerade tippt, wird nicht unterbrochen', () => {
  assert.equal(mayReload({ busy: false, touchedAt: now - minute, shownAt: now - 2 * minute, now }), false);
});

test('Update: Offene Dialoge, Eingaben und Spiele warten immer', () => {
  assert.equal(mayReload({ busy: true, touchedAt: 0, shownAt: now, now }), false);
  assert.equal(mayReload({ busy: true, touchedAt: now - 120 * minute, shownAt: 0, now }), false);
});

test('Update: Das Wandtablet lädt nach einer halben Stunde Ruhe', () => {
  assert.equal(mayReload({ busy: false, touchedAt: now - 29 * minute, shownAt: 0, now }), false);
  assert.equal(mayReload({ busy: false, touchedAt: now - 31 * minute, shownAt: 0, now }), true);
});
