import type { FamilyNote } from '../types/familyNote';
import { noteColors, noteKindLabels } from '../constants/noteOptions';

export interface NotePaper {
  tone: 'butter' | 'rose' | 'blush' | 'sage' | 'dove' | 'plum';
  background: string;
  accent: string;
  label: string;
}

const paperDefinitions: NotePaper[] = [
  { tone: 'rose', background: 'var(--fh-note-rose)', accent: 'var(--fh-note-rose-accent)', label: 'Ton' },
  { tone: 'sage', background: 'var(--fh-note-sage)', accent: 'var(--fh-note-sage-accent)', label: 'Salbei' },
  { tone: 'dove', background: 'var(--fh-note-dove)', accent: 'var(--fh-note-dove-accent)', label: 'Taube' },
  { tone: 'plum', background: 'var(--fh-note-plum)', accent: 'var(--fh-note-plum-accent)', label: 'Pflaume' },
  { tone: 'butter', background: 'var(--fh-note-butter)', accent: 'var(--fh-note-butter-accent)', label: 'Butter' },
  { tone: 'blush', background: 'var(--fh-note-blush)', accent: 'var(--fh-note-blush-accent)', label: 'Rose' }
];
const papers = Object.fromEntries(noteColors.map((color, index) => [color.toLowerCase(), paperDefinitions[index]])) as Record<string, NotePaper>;

export function notePaper(color: string): NotePaper {
  return papers[color.trim().toLowerCase()] ?? paperDefinitions[4];
}

export function noteKind(icon: string): string {
  return noteKindLabels[icon] ?? 'Hinweis';
}

export function formatNoteTime(value: string, now = new Date()): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'unbekannt';
  const sameDay = date.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const time = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' }).format(date);
  if (sameDay) {
    const minutes = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 60_000));
    if (minutes < 60) return `vor ${Math.max(1, minutes)} Min.`;
    return `heute ${time}`;
  }
  if (date.toDateString() === yesterday.toDateString()) return `gestern ${time}`;
  if (isSameCalendarWeek(date, now)) return `${new Intl.DateTimeFormat('de-DE', { weekday: 'short' }).format(date)} ${time}`;
  return new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' }).format(date);
}

function isSameCalendarWeek(first: Date, second: Date): boolean {
  const startOfWeek = (value: Date) => {
    const start = new Date(value);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return start.getTime();
  };
  return startOfWeek(first) === startOfWeek(second);
}

export function noteLabel(note: FamilyNote): string {
  const important = note.isImportant ? ', wichtig' : '';
  const expiry = note.expiresOn ? `, sichtbar bis ${note.expiresOn}` : '';
  return `${noteKind(note.icon)}${important}: ${note.title}. Von ${note.createdBy.name}, ${formatNoteTime(note.createdAt)}${expiry}`;
}

export function noteRotation(id: string): number {
  const seed = Array.from(id).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return ((seed % 25) - 12) / 10;
}
