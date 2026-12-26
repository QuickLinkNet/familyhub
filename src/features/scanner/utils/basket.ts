import type { BasketEntry, ScanAnswer } from '../types/scan';

/** Neuestes zuerst. Dasselbe Produkt bleibt eine Zeile und merkt sich, wie es angefangen hat. */
export function addToBasket(basket: BasketEntry[], answer: ScanAnswer): BasketEntry[] {
  const { product, item, scanId, result } = answer;
  if (!product || !item) return basket;
  const known = basket.find(entry => entry.itemId === item.id);
  const entry: BasketEntry = { product, itemId: item.id, quantity: item.quantity, result: known?.result ?? result, scanIds: [...(known?.scanIds ?? []), ...(scanId ? [scanId] : [])] };
  return [entry, ...basket.filter(other => other.itemId !== item.id)];
}

/** Der Stand vor einem Scan. `before` ist die Zeile von damals, falls es sie schon gab. */
export const takeFromBasket = (basket: BasketEntry[], itemId: string, before: BasketEntry | undefined) => (before
  ? basket.map(entry => (entry.itemId === itemId ? before : entry))
  : basket.filter(entry => entry.itemId !== itemId));

export const wasListed = (entry: BasketEntry) => entry.result === 'raised' || entry.result === 'present';
export const countThings = (count: number) => (count === 1 ? '1 Sache' : `${count} Sachen`);
