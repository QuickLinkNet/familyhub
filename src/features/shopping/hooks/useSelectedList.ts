import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ShoppingList } from '../types/shopping';
import { lastListId, rememberList } from '../utils/lastList';

/** Die offene Liste: aus der Adresse, sonst die zuletzt benutzte, sonst die erste. */
export function useSelectedList(lists: ShoppingList[]) {
  const [params, setParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState(() => params.get('liste') ?? lastListId());
  const selected = lists.find(list => list.id === selectedId) ?? lists[0] ?? null;
  const id = selected?.id;
  useEffect(() => {
    if (!id) return;
    rememberList(id);
    if (params.get('liste') === id) return;
    const next = new URLSearchParams(params);
    next.set('liste', id);
    setParams(next, { replace: true });
  }, [id, params, setParams]);
  return { selected, select: setSelectedId };
}
