/** Kurze Grüße in der Online-Runde. Kein Tippen, keine eigenen Texte. Dieselben Kennungen prüft der Server (GolfRules::EMOTES). */
export type EmoteId = 'winken' | 'lachen' | 'klatschen' | 'staunen' | 'aergern';
export const EMOTES: Record<EmoteId, { icon: string; name: string }> = {
  winken: { icon: '👋', name: 'Winken' },
  lachen: { icon: '😂', name: 'Lachen' },
  klatschen: { icon: '👏', name: 'Klatschen' },
  staunen: { icon: '😮', name: 'Staunen' },
  aergern: { icon: '😤', name: 'Ärgern' },
};
export const EMOTE_IDS = Object.keys(EMOTES) as EmoteId[];
/** Ein Gruß von einem Platz, fortlaufend nummeriert. */
export interface Greeting { n: number; seat: number; emote: EmoteId }
