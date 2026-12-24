import type { CardAccentId } from '../../../theme/cardAccents';
import type { CardGroupKey } from '../types/board';

export interface CardGroup { key: CardGroupKey; label: string; icon: string; accent: CardAccentId }

/** Sieben Farbgruppen wie an der Magnettafel. „Benehmen“ sind Regeln, keine Aufgaben. */
export const cardGroups: CardGroup[] = [
  { key: 'morgen', label: 'Morgen', icon: '🌅', accent: 'butter' },
  { key: 'abend', label: 'Abend', icon: '🌙', accent: 'plum' },
  { key: 'haushalt', label: 'Haushalt', icon: '🏠', accent: 'rose' },
  { key: 'schule', label: 'Schule & Lernen', icon: '🎒', accent: 'clay' },
  { key: 'essen', label: 'Essen & Trinken', icon: '🥕', accent: 'sage' },
  { key: 'pflege', label: 'Körperpflege', icon: '🫧', accent: 'dove' },
  { key: 'benehmen', label: 'Benehmen', icon: '💛', accent: 'navy' },
];

export const groupOf = (key: CardGroupKey) => cardGroups.find(group => group.key === key) ?? cardGroups[2];
export const isRuleGroup = (key: CardGroupKey) => key === 'benehmen';

/** An der Tafel hängen die Karten im Tageslauf: morgens zuerst, abends zuletzt. */
export const dayFlow: CardGroupKey[] = ['morgen', 'pflege', 'schule', 'essen', 'haushalt', 'abend', 'benehmen'];

/** Bilder für selbst beschriftete Karten. */
export const cardIcons = ['⭐', '🧸', '🍽️', '🧹', '🧺', '🗑️', '🛒', '🪴', '🐹', '🐕', '🐈', '🐔', '✏️', '📚', '🎒', '🎨', '🎻', '⚽', '🏊', '♟️', '🥦', '🍎', '💧', '🥛', '🪥', '🧼', '🚿', '👕', '🌛', '📵', '💊', '👓', '🚲', '🙏', '❤️', '🤝'] as const;
