import type { CardAccentId } from '../../../theme/cardAccents';
import type { DayPart, MagnetGroupKey, PlaceKey, PlannerPlace } from '../types/planner';

export interface PlannerGroup { key: MagnetGroupKey; label: string; icon: string; accent: CardAccentId }

/** Acht Farbgruppen wie am magnetischen Wochenplaner (Spec 33 §2). */
export const magnetGroups: PlannerGroup[] = [
  { key: 'termine', label: 'Termine', icon: '🩺', accent: 'sage' },
  { key: 'sport', label: 'Sport', icon: '⚽', accent: 'lagoon' },
  { key: 'freizeit', label: 'Freizeit', icon: '🎨', accent: 'moss' },
  { key: 'familie', label: 'Familie', icon: '👵', accent: 'plum' },
  { key: 'aufgaben', label: 'Aufgaben', icon: '🧹', accent: 'clay' },
  { key: 'feste', label: 'Feste', icon: '🎂', accent: 'butter' },
  { key: 'besonders', label: 'Besondere Tage', icon: '⭐', accent: 'rose' },
  { key: 'alltag', label: 'Wer ist wo?', icon: '💼', accent: 'navy' },
];

export const plannerGroup = (key: MagnetGroupKey) => magnetGroups.find(group => group.key === key) ?? magnetGroups[0];

export const dayParts: { key: DayPart; label: string; icon: string }[] = [
  { key: 'MORNING', label: 'Vormittag', icon: '🌅' },
  { key: 'AFTERNOON', label: 'Nachmittag', icon: '☀️' },
  { key: 'EVENING', label: 'Abend', icon: '🌙' },
];
export const partLabel = (part: DayPart | null) => dayParts.find(entry => entry.key === part)?.label ?? 'Ganzer Tag';

export const places: { key: PlaceKey; label: string; icon: string }[] = [
  { key: 'WORK', label: 'Arbeit', icon: '💼' },
  { key: 'HOME', label: 'Zuhause', icon: '🏠' },
  { key: 'KITA', label: 'Kita', icon: '🧸' },
  { key: 'NAP', label: 'Mittagsschlaf', icon: '😴' },
  { key: 'HOLIDAY', label: 'Urlaub', icon: '🏖️' },
  { key: 'SICK', label: 'Krank', icon: '🤒' },
];

/** Bild und Text eines Feldes in „Wer ist wo?“. */
export function placeFace({ place, until }: PlannerPlace) {
  if (place === 'SCHOOL') return { icon: '🏫', label: until ? `bis ${until.replace(/^0/, '')}` : 'Schule' };
  return places.find(entry => entry.key === place) ?? places[0];
}

/** Bilder für selbst gemachte Magnete. */
export const magnetIcons = ['⭐', '📌', '🩺', '🦷', '💇', '💊', '🎵', '🎻', '⚽', '🏊', '🤸', '🐴', '🎨', '🧩', '🎲', '🎬', '📚', '🌳', '🏕️', '🧺', '🍕', '🍦', '👵', '🏡', '👋', '🎂', '🎁', '🎈', '🎄', '🧹', '🗑️', '🛒', '🐕', '🐈', '🐔', '🪴', '🚗', '🚆', '✈️', '🛠️', '📦', '❤️'] as const;
