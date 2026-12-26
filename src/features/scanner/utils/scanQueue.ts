import type { ScanInput } from '../types/scan';

const storageKey = 'familyhub:scan-queue';
/** `ask`: Den Code kennt noch niemand, FamilyHub fragt beim nächsten Öffnen des Scanners. */
export interface WaitingScan extends ScanInput { ask?: boolean }

export function readQueue(): WaitingScan[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(value) ? value.filter((entry): entry is WaitingScan => typeof entry?.code === 'string' && typeof entry?.listId === 'string') : [];
  } catch { return []; }
}

export function writeQueue(queue: WaitingScan[]) {
  try { window.localStorage.setItem(storageKey, JSON.stringify(queue.slice(0, 60))); }
  catch { /* Ohne Speicher gilt die Liste nur für diese Runde. */ }
}
