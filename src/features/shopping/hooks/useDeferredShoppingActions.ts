import { useState } from 'react';
import { useDeferredAction } from '../../../components/molecules/useDeferredAction';
import { useClearCheckedItems, useDeleteShoppingItem } from './useShopping';
import type { ShoppingItem } from '../types/shopping';

export type PendingShoppingAction =
  | { kind: 'item'; item: ShoppingItem }
  | { kind: 'clear'; listId: string; count: number; ids: string[] };

const idsOf = (action: PendingShoppingAction) => (action.kind === 'item' ? [action.item.id] : action.ids);

/** Löschen und Ausräumen mit Rückgängig-Frist. `hidden` ist bis dahin schon aus der Ansicht verschwunden. */
export function useDeferredShoppingActions() {
  const removeItem = useDeleteShoppingItem();
  const clearItems = useClearCheckedItems();
  const [error, setError] = useState<string | null>(null);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const show = (ids: string[]) => setHidden(current => new Set([...current].filter(id => !ids.includes(id))));
  const deferred = useDeferredAction<PendingShoppingAction>({
    commit: action => action.kind === 'item' ? removeItem.mutateAsync(action.item.id) : clearItems.mutateAsync(action.listId),
    restore: action => show(idsOf(action)),
    onError: cause => setError(cause instanceof Error ? cause.message : 'Die Änderung konnte nicht gespeichert werden.')
  });
  const request = (action: PendingShoppingAction) => {
    setError(null);
    setHidden(current => new Set([...current, ...idsOf(action)]));
    deferred.request(action);
  };

  const { pending } = deferred;
  return {
    ...deferred,
    error,
    hidden,
    message: pending && (pending.kind === 'item' ? `„${pending.item.name}“ gelöscht` : `${pending.count} Artikel aus dem Wagen entfernt`),
    clearError: () => setError(null),
    requestItem: (item: ShoppingItem) => request({ kind: 'item', item }),
    requestClear: (listId: string, ids: string[]) => request({ kind: 'clear', listId, count: ids.length, ids })
  };
}
