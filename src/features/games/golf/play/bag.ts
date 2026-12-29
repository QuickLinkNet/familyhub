import type { ItemId } from '../model/items.ts';

/** Der Beutel mit gekauften Helfern. Wer ihn füllt, weiß nur die Seite, die das Spielfeld öffnet. */
export interface Bag { count: (item: ItemId) => number; spend: (item: ItemId) => void }
export const EMPTY_BAG: Bag = { count: () => 0, spend: () => {} };
