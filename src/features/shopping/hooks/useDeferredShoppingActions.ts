import { useCallback, useEffect, useRef, useState } from 'react';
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
  const [pending, setPending] = useState<PendingShoppingAction | null>(null);
  const [seconds, setSeconds] = useState(5);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingRef = useRef<PendingShoppingAction | null>(null);
  pendingRef.current = pending;

  const restore = useCallback((action: PendingShoppingAction) => {
    onRestore(action.kind === 'item' ? [action.item.id] : action.ids);
  }, [onRestore]);

  const send = useCallback((action: PendingShoppingAction) => {
    const onError = (cause: unknown) => {
      restore(action);
      setError(cause instanceof Error ? cause.message : 'Die Änderung konnte nicht gespeichert werden.');
    };
    if (action.kind === 'item') removeItem.mutate(action.item.id, { onError });
    else clearItems.mutate(action.listId, { onError });
  }, [clearItems, removeItem, restore]);

  const flush = useCallback(() => {
    const action = pendingRef.current;
    if (!action) return;
    pendingRef.current = null;
    setPending(null);
    send(action);
  }, [send]);

  useEffect(() => {
    const handleVisibility = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => { document.removeEventListener('visibilitychange', handleVisibility); flush(); };
  }, [flush]);

  useEffect(() => {
    if (pending) setSeconds(5);
  }, [pending?.kind, pending?.kind === 'item' ? pending.item.id : pending?.kind === 'clear' ? pending.listId : null]);

  useEffect(() => {
    if (!pending || paused) return undefined;
    const interval = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    const timeout = window.setTimeout(flush, seconds * 1000);
    return () => { window.clearInterval(interval); window.clearTimeout(timeout); };
  }, [flush, paused, pending]);

  const requestItem = useCallback((item: ShoppingItem) => { setError(null); setPending({ kind: 'item', item }); }, []);
  const requestClear = useCallback((listId: string, ids: string[]) => { setError(null); setPending({ kind: 'clear', listId, count: ids.length, ids }); }, []);
  const undo = useCallback(() => {
    const action = pendingRef.current;
    if (!action) return;
    pendingRef.current = null;
    setPending(null);
    restore(action);
  }, [restore]);

  return { pending, seconds, error, paused, setPaused, clearError: () => setError(null), requestItem, requestClear, undo };
}
