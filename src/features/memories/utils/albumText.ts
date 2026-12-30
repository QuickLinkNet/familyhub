import { formatDay } from '../../../utils/dates';
import type { MemoryMedia } from '../types/memory';

export const memoriesLabel = (count: number) => (count === 0 ? 'noch leer' : count === 1 ? '1 Erinnerung' : `${count} Erinnerungen`);
export const photoAlbumsLabel = (count: number) => (count === 1 ? '1 Fotoalbum' : `${count} Fotoalben`);
export const albumsLabel = (count: number) => (count === 1 ? '1 Album' : `${count} Alben`);
export const longDate = (day: string | Date) => formatDay(day, { day: 'numeric', month: 'long', year: 'numeric' });
export const mediaWord = (media: MemoryMedia) => (media.kind === 'IMAGE' ? 'Foto' : 'Video');

interface SharedLink { active: boolean; hasPin: boolean; expiresAt: string | null; revokedAt: string | null }

const linkDay = (value: string) => formatDay(new Date(value), { day: 'numeric', month: 'long' });

/** „unbegrenzt“, „bis 8. Januar“, „Abgelaufen am …“ oder „Beendet am …“. */
export function linkValidity({ active, expiresAt, revokedAt }: SharedLink) {
  if (revokedAt) return `Beendet am ${linkDay(revokedAt)}`;
  if (!expiresAt) return active ? 'unbegrenzt' : 'Abgelaufen';
  return active ? `bis ${linkDay(expiresAt)}` : `Abgelaufen am ${linkDay(expiresAt)}`;
}

export const activeFirst = <T extends { active: boolean }>(links: T[]) => [...links].sort((a, b) => Number(b.active) - Number(a.active));
