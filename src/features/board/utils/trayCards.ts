import { cardCatalogue } from '../constants/cardCatalogue';
import type { BoardCard, BoardWeek, CardDraft, CardGroupKey } from '../types/board';

export type TrayGroup = CardGroupKey | 'own';

/** Karte im Kasten. `pinned` ist gesetzt, wenn sie schon an der Tafel hängt. */
export interface TrayCard { id: string; draft: CardDraft; pinned: BoardCard | null }

/** Alle Karten im Kasten, eigene zuerst. */
export function trayCards(week: BoardWeek): TrayCard[] {
  const byKey = new Map(week.cards.map(card => [card.key ?? card.id, card]));
  return [
    ...week.ownCards.map(({ id, group, icon, title, stars, isPrivate }) => ({ id, draft: { id, key: null, group, icon, title, stars, isPrivate }, pinned: byKey.get(id) ?? null })),
    ...cardCatalogue.map(card => ({ id: card.key, draft: card, pinned: byKey.get(card.key) ?? null })),
  ];
}

/** Suche geht über den ganzen Kasten, sonst zählt die Farbgruppe. Was schon hängt, steht hinten. */
export function filterTray(cards: TrayCard[], group: TrayGroup, query: string) {
  const words = query.trim().toLocaleLowerCase('de-DE');
  return cards
    .filter(({ draft }) => (words ? draft.title.toLocaleLowerCase('de-DE').includes(words) : group === 'own' ? !draft.key : draft.group === group && Boolean(draft.key)))
    .sort((a, b) => Number(Boolean(a.pinned)) - Number(Boolean(b.pinned)));
}
