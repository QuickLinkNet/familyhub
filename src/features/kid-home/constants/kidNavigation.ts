export interface KidNavItem {
  path: string;
  label: string;
  emoji: string;
  /** Nur auf Desktop und Tablet, nicht auf dem Handy (Spec 22, E1). */
  wideOnly?: boolean;
}

/** Wenige, große Ziele. Familie, Einstellungen, Backup und Administration stehen hier bewusst nicht. */
export const kidNavItems: KidNavItem[] = [
  { path: '/', label: 'Heute', emoji: '🏠' },
  { path: '/board', label: 'Tafel', emoji: '🧲' },
  { path: '/tasks', label: 'Aufgaben', emoji: '✅' },
  { path: '/rewards', label: 'Sterne', emoji: '⭐' },
  { path: '/school', label: 'Schule', emoji: '🎒' },
  { path: '/games', label: 'Spiele', emoji: '🎮' },
  { path: '/music', label: 'Musik', emoji: '🎵', wideOnly: true },
  { path: '/memories', label: 'Album', emoji: '📸', wideOnly: true },
];

/** Bequeme Breite eines Ziels samt Beschriftung, in Pixeln. */
const tabWidth = { phone: 52, wide: 84 };
/** Innenabstand der Leiste links und rechts zusammen. */
const barPadding = { phone: 8, wide: 16 };
/** Wird es eng, wandern diese Ziele der Reihe nach unter „Mehr“. */
const firstToMore = ['/memories', '/school', '/board', '/music', '/rewards'];

/** Verteilt die Ziele auf die untere Leiste und „Mehr“. Ohne gemessene Breite stehen alle in der Leiste. */
export function splitKidTabs(barWidth: number, phone: boolean): { tabs: KidNavItem[]; more: KidNavItem[] } {
  const items = phone ? kidNavItems.filter(item => !item.wideOnly) : kidNavItems;
  const places = Math.floor(phone ? (barWidth - barPadding.phone) / tabWidth.phone : (barWidth - barPadding.wide) / tabWidth.wide);
  if (barWidth <= 0 || places >= items.length) return { tabs: items, more: [] };
  const hidden = firstToMore.filter(path => items.some(item => item.path === path)).slice(0, items.length - places + 1);
  return { tabs: items.filter(item => !hidden.includes(item.path)), more: items.filter(item => hidden.includes(item.path)) };
}

export const isKidNavCurrent = (path: string, current: string) => current === path || (path !== '/' && current.startsWith(`${path}/`));
