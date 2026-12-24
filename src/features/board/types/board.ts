export type CardGroupKey = 'morgen' | 'abend' | 'haushalt' | 'schule' | 'essen' | 'pflege' | 'benehmen';
export type MagnetShape = 'stern' | 'planet' | 'blume' | 'rakete' | 'herz';

/** Was auf einer Karte steht, egal ob im Kasten oder an der Tafel. */
export interface CardFace {
  group: CardGroupKey;
  icon: string;
  title: string;
  stars: number;
  isPrivate: boolean;
}

export interface CatalogueCard extends CardFace { key: string }

/** Wer die Karte an welchen Tagen hat, 1 = Montag … 7 = Sonntag. */
export interface CardMember { memberId: string; weekdays: number[] }

export interface BoardCard extends CardFace {
  id: string;
  /** `null` bei selbst beschrifteten Karten. */
  key: string | null;
  kind: 'TASK' | 'RULE';
  onBoard: boolean;
  members: CardMember[];
}

/** Karte zum Anheften: aus dem Katalog (`key`), eine eigene (`id`) oder ganz neu. */
export interface CardDraft extends CardFace { id?: string; key?: string | null }

export interface BoardKid { id: string; name: string; color: string; avatarUrl: string | null; magnet: MagnetShape }
export interface BoardMark { cardId: string; memberId: string; date: string }

export interface BoardWeek {
  today: string;
  weekStart: string;
  isCurrentWeek: boolean;
  kids: BoardKid[];
  cards: BoardCard[];
  marks: BoardMark[];
  /** Selbst beschriftete Karten im Kasten, nur für Eltern. */
  ownCards: BoardCard[];
}

export interface PinInput { cards: CardDraft[]; members: CardMember[] }
