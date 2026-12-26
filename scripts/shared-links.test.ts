import assert from 'node:assert/strict';
import test from 'node:test';
import type { MemoryAlbumShare, MemoryEvent, MemoryShare, ShareLink } from '../src/features/memories/types/memory.ts';
import { sharedLinks } from '../src/features/memories/utils/sharedLinks.ts';

const album = (id: string, title: string, pictureIds: string[]): MemoryEvent => ({ id, title, description: null, eventDate: '2026-07-01', mediaCount: pictureIds.length, coverMediaId: null, pictureIds, latestMediaAt: null, createdAt: '', updatedAt: '' });
const link = (id: string, day: number): ShareLink => ({ id, hasPin: false, active: true, expiresAt: null, revokedAt: null, createdAt: `2026-12-${String(day).padStart(2, '0')}T10:00:00+00:00`, lastAccessedAt: null, url: null });
const family = (id: string, day: number, eventIds?: string[]): MemoryAlbumShare => ({ ...link(id, day), scope: eventIds ? 'SELECTED' : 'ALL', eventIds: eventIds ?? [] });
const single = (id: string, day: number, eventId: string): MemoryShare => ({ ...link(id, day), eventId });

const sea = album('see', 'Am See', ['s1', 's2', 's3']);
const wood = album('wald', 'Im Wald', ['w1', 'w2']);
const empty = album('leer', 'Noch leer', []);
const albums = [sea, wood, empty];

test('Geteilte Links: Familien- und Albumlinks stehen zusammen, neueste zuerst', () => {
  const all = sharedLinks(albums, [family('f', 5), family('g', 1, ['see'])], [single('e', 9, 'wald')]);
  assert.deepEqual(all.map(entry => [entry.link.id, entry.kind]), [['e', 'album'], ['f', 'family'], ['g', 'family']]);
});

test('Geteilte Links: Titel und Bilder sagen, was man sieht', () => {
  const [all, two, one] = sharedLinks(albums, [family('a', 9), family('b', 8, ['wald', 'see']), family('c', 7, ['see'])], []);
  assert.deepEqual([all.title, all.pictureIds], ['Alle Alben', ['s1', 'w1']]);
  assert.deepEqual([two.title, two.note, two.pictureIds], ['2 Alben', 'Am See, Im Wald', ['s1', 'w1']]);
  assert.deepEqual([one.title, one.note, one.pictureIds], ['Am See', 'Nur dieses Album', ['s1', 's2', 's3']]);
});

test('Geteilte Links: Gelöschte Alben', () => {
  const all = sharedLinks([sea], [family('f', 2, ['weg'])], [single('e', 1, 'weg')]);
  assert.deepEqual(all.map(entry => [entry.link.id, entry.title, entry.pictureIds]), [['f', 'Kein Album mehr', []]]);
});
