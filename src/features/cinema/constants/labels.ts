import type { OfferKind, TitleKind } from '../types/cinema';

export const urgencyLabels = ['Noch offen', 'Irgendwann', 'Mal sehen', 'Gern', 'Bald', 'Brennt!'] as const;
export const urgencies = [1, 2, 3, 4, 5] as const;
export const scoreLabels = ['', 'Zeitverschwendung', 'Schlimm', 'Eher nicht', 'Zäh', 'Geht so', 'Ganz nett', 'Gut', 'Richtig gut', 'Großartig', 'Meisterwerk'] as const;
export const kindLabels: Record<TitleKind, { one: string; many: string }> = { movie: { one: 'Film', many: 'Filme' }, series: { one: 'Serie', many: 'Serien' } };
export const offerLabels: Record<OfferKind, string> = { subscription: 'im Abo', free: 'kostenlos', rent: 'leihen', buy: 'kaufen' };
/** So viele Plätze zeigt jede Liste, der Rest steht unter „Alle ansehen“. */
export const topPlaces = 10;
