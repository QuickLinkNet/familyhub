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

export const isKidNavCurrent = (path: string, current: string) => current === path || (path !== '/' && current.startsWith(`${path}/`));
