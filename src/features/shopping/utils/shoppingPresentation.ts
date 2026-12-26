import { categoryMeta } from '../constants/categories';
import type { ShoppingItem } from '../types/shopping';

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

/** Die kleine Zeile: „2 Dosen, für die Lasagne“ oder „1 kg, von Alex“. Im Wagen steht, wer es wann eingepackt hat. */
export function itemDetail(item: ShoppingItem): string {
  if (item.isChecked) return [item.checkedBy?.name ?? 'Familie', formatCheckedTime(item.checkedAt)].filter(Boolean).join(', ');
  return [item.quantity, item.note || `von ${item.addedBy.name ?? 'der Familie'}`].filter(Boolean).join(', ');
}

export function itemLabel(item: ShoppingItem): string {
  const details = [categoryMeta[item.category].label, item.quantity, item.note, item.isUrgent ? 'dringend' : null, item.addedBy.name ? `von ${item.addedBy.name}` : null].filter(Boolean);
  return `${item.name}${details.length ? `, ${details.join(', ')}` : ''}`;
}
