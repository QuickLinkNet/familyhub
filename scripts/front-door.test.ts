import assert from 'node:assert/strict';
import test from 'node:test';
import { base64UrlFromBytes, bytesFromBase64Url } from '../src/features/auth/utils/webauthn.ts';
import { isGuestPath } from '../src/features/navigation/utils/guestPaths.ts';
import { callNames, firstName } from '../src/utils/callName.ts';

const namesOf = (...names: string[]) => [...callNames(names.map((name, id) => ({ id: String(id), name }))).values()];

test('Rufname: Der Vorname reicht, solange er eindeutig ist', () => {
  assert.equal(firstName('  Ida Muster '), 'Ida');
  assert.deepEqual(namesOf('Jonas Muster', 'Miriam Muster', 'Özge'), ['Jonas', 'Miriam', 'Özge']);
});

test('Rufname: Gleiche Vornamen bekommen den Nachnamen dazu', () => {
  assert.deepEqual(namesOf('Alex Muster', 'Alex Beispiel', 'Kim Muster'), ['Alex M.', 'Alex B.', 'Kim']);
  assert.deepEqual(namesOf('Alex Muster', 'Alex Meier'), ['Alex Muster', 'Alex Meier']);
  assert.deepEqual(namesOf('Alex', 'Alex Muster'), ['Alex', 'Alex M.']);
});

test('Haustür: Binärwerte überstehen den Weg zum Server', () => {
  const bytes = Uint8Array.from({ length: 256 }, (_, index) => index);
  const text = base64UrlFromBytes(bytes.buffer);
  assert.match(text, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(bytesFromBase64Url(text), bytes);
  assert.deepEqual(bytesFromBase64Url(base64UrlFromBytes(Uint8Array.of(251, 255).buffer)), Uint8Array.of(251, 255));
});

test('Eigene Adresse: öffnet ohne Anmeldung, die übrigen Seiten nicht', () => {
  for (const path of ['/kind/abcd-efgh-jkmn-pqrs', '/start', '/join', '/share/x']) assert.equal(isGuestPath(path), true, path);
  for (const path of ['/', '/kind', '/kinder', '/family']) assert.equal(isGuestPath(path), false, path);
});
