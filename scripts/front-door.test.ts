import assert from 'node:assert/strict';
import test from 'node:test';
import type { AuthProfile } from '../src/features/auth/types/auth.ts';
import { completedName, nameRest, profileByName } from '../src/features/auth/utils/loginName.ts';
import { base64UrlFromBytes, bytesFromBase64Url } from '../src/features/auth/utils/webauthn.ts';

const person = (name: string): AuthProfile => ({ id: name, name, color: '#5F9A9A', role: 'PARENT', requiresSecret: true });
const family = ['Jonas', 'Johanna', 'Miriam', 'Özge', 'Ida Marie'].map(person);

test('Haustür: Namen gelten ohne Rücksicht auf Großschreibung und Leerzeichen', () => {
  assert.equal(profileByName(family, ' jonas ')?.name, 'Jonas');
  assert.equal(profileByName(family, 'ÖZGE')?.name, 'Özge');
  assert.equal(profileByName(family, 'Jon'), null);
  assert.equal(profileByName(family, ''), null);
});

test('Haustür: Der Rest erscheint erst, wenn nur noch eine Person passt', () => {
  assert.equal(nameRest(family, 'Jo'), '');
  assert.equal(nameRest(family, 'jon'), 'as');
  assert.equal(nameRest(family, 'm'), 'iriam');
  assert.equal(nameRest(family, 'Ida '), 'Marie');
  assert.equal(nameRest(family, 'Miriam'), '');
  assert.equal(nameRest(family, 'x'), '');
  assert.equal(nameRest(family, ''), '');
});

test('Haustür: Ergänzte Namen bekommen ihre richtige Schreibweise', () => {
  assert.equal(completedName(family, 'mi'), 'Miriam');
  assert.equal(completedName(family, 'MIRIAM '), 'Miriam');
  assert.equal(completedName(family, 'Jo'), 'Jo');
  assert.equal(completedName(family, ' Unbekannt '), 'Unbekannt');
});

test('Haustür: Binärwerte überstehen den Weg zum Server', () => {
  const bytes = Uint8Array.from({ length: 256 }, (_, index) => index);
  const text = base64UrlFromBytes(bytes.buffer);
  assert.match(text, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(bytesFromBase64Url(text), bytes);
  assert.deepEqual(bytesFromBase64Url(base64UrlFromBytes(Uint8Array.of(251, 255).buffer)), Uint8Array.of(251, 255));
});
