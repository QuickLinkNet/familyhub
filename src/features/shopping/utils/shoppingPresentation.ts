import { memberPalette, resolveMemberColor, type MemberPaletteEntry } from '../../../theme/memberPalette';
import { categoryMeta } from '../constants/categories';
import type { ShoppingItem } from '../types/shopping';

export interface ListAccent extends MemberPaletteEntry {
  css: Record<string, string>;
}

export function listAccent(color: string | null | undefined): ListAccent {
  const resolved = resolveMemberColor(color ?? '');
  const entry = memberPalette.find(item => item.base.toLowerCase() === resolved.toLowerCase()) ?? memberPalette.find(item => item.id === 'sage')!;
  return {
    ...entry,
    css: {
      '--shopping-accent-base': entry.base,
      '--shopping-accent-avatar': entry.avatar,
      '--shopping-accent-text': entry.text,
      '--shopping-accent-soft': entry.soft,
      '--shopping-accent-night': entry.night
    }
  };
}

export function formatCheckedTime(value: string | null, now = new Date()): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const time = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' }).format(date);
  if (date.toDateString() === now.toDateString()) return time;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return `gestern ${time}`;
  return `${new Intl.DateTimeFormat('de-DE', { weekday: 'short' }).format(date)} ${time}`;
}

export function itemLabel(item: ShoppingItem): string {
  const details = [categoryMeta[item.category].label, item.quantity, item.note, item.isUrgent ? 'dringend' : null, item.addedBy.name ? `von ${item.addedBy.name}` : null].filter(Boolean);
  return `${item.name}${details.length ? `, ${details.join(', ')}` : ''}`;
}
