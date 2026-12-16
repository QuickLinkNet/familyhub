import { useState } from 'react';
import { useDeferredAction } from '../../../components/molecules/useDeferredAction';
import { useClearCheckedItems, useDeleteShoppingItem } from './useShopping';
import type { ShoppingItem } from '../types/shopping';

export type PendingShoppingAction =
  | { kind: 'item'; item: ShoppingItem }
  | { kind: 'clear'; listId: string; count: number; ids: string[] };

interface Options {
  onRestore: (ids: string[]) => void;
}

export function useDeferredShoppingActions({ onRestore }: Options) {
  const removeItem = useDeleteShoppingItem();
  const clearItems = useClearCheckedItems();
  const [error, setError] = useState<string | null>(null);
  const deferred = useDeferredAction<PendingShoppingAction>({
    commit: action => action.kind === 'item' ? removeItem.mutateAsync(action.item.id) : clearItems.mutateAsync(action.listId),
    restore: action => onRestore(action.kind === 'item' ? [action.item.id] : action.ids),
    onError: cause => setError(cause instanceof Error ? cause.message : 'Die Änderung konnte nicht gespeichert werden.')
  });
  const request = (action: PendingShoppingAction) => {
    setError(null);
    deferred.request(action);
  };

  return {
    ...deferred,
    error,
    clearError: () => setError(null),
    requestItem: (item: ShoppingItem) => request({ kind: 'item', item }),
    requestClear: (listId: string, ids: string[]) => request({ kind: 'clear', listId, count: ids.length, ids })
  };
}
