import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { errorMessage } from '../../../utils/errorMessage';
import { useDeleteShoppingItem, useShoppingLists, useUpdateShoppingItem } from '../../shopping/hooks/useShopping';
import type { BasketEntry } from '../types/scan';

/** Mengen nach dem Scannen ändern. Die Zahl springt sofort, gespeichert wird der Reihe nach. */
export function useBasketQuantity(setBasket: Dispatch<SetStateAction<BasketEntry[]>>) {
  const lists = useShoppingLists();
  const update = useUpdateShoppingItem();
  const remove = useDeleteShoppingItem();
  const line = useRef<Promise<unknown>>(Promise.resolve());
  const [error, setError] = useState<string | null>(null);
  const enqueue = (work: () => Promise<unknown>) => {
    setError(null);
    line.current = line.current.then(work).catch(cause => setError(errorMessage(cause, 'Die Menge konnte nicht gespeichert werden.')));
  };
  return {
    error,
    change: (entry: BasketEntry, quantity: string) => {
      setBasket(current => current.map(other => (other.itemId === entry.itemId ? { ...other, quantity } : other)));
      const item = lists.data?.flatMap(list => list.items).find(({ id }) => id === entry.itemId);
      enqueue(() => update.mutateAsync({ id: entry.itemId, item: { name: item?.name ?? entry.product.name, category: item?.category ?? entry.product.category, note: item?.note ?? '', isUrgent: item?.isUrgent ?? false, quantity } }));
    },
    remove: (entry: BasketEntry) => {
      setBasket(current => current.filter(other => other.itemId !== entry.itemId));
      enqueue(() => remove.mutateAsync(entry.itemId));
    },
  };
}
