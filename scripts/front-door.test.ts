import assert from 'node:assert/strict';
import test from 'node:test';
import { base64UrlFromBytes, bytesFromBase64Url } from '../src/features/auth/utils/webauthn.ts';
import { startAddress, startKeyFrom } from '../src/features/companion/utils/homeScreenIcon.ts';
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

test('Eigenes Symbol: Der Schlüssel steht hinter der Raute und kommt nur vollständig zurück', () => {
  const key = 'aZ09_-'.padEnd(43, 'k');
  assert.equal(new URL(startAddress(key), 'https://example.org').pathname, '/start');
  assert.equal(startKeyFrom(new URL(startAddress(key), 'https://example.org').hash), key);
  for (const broken of ['', '#', '#zu-kurz', `#${key}x`, '#' + '<'.repeat(43)]) assert.equal(startKeyFrom(broken), null);
});
