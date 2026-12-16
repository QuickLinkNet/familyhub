import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import type { FamilyList } from '../types/familyList';
import { useFamilyLists } from './useFamilyLists';
import type { ListActions } from './useListActions';

/** Was wartet oder gerade gesendet wird, gilt in der Ansicht schon als geschehen. */
function withPending(list: FamilyList, { switched, removing, tidying, restarting }: ListActions): FamilyList {
  const tidied = new Set(tidying.marked.get(list.id)?.items.filter(item => item.isCompleted).map(item => item.id));
  const restarted = restarting.marked.has(list.id);
  return {
    ...list,
    items: list.items
      .filter(item => !removing.marked.has(item.id) && !tidied.has(item.id))
      .map(item => ({ ...item, isCompleted: switched.get(item.id) ?? (item.isCompleted && !restarted) })),
  };
}

/** Gewählte Liste aus der Adresse, ruhige Reihenfolge im Regal und der Filter nach Person. */
export function useListsView(actions: ListActions) {
  const query = useFamilyLists();
  const family = useFamilyMembers();
  const { user, isAdult } = useCurrentUser();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState('');
  const [notice, setNotice] = useTimedMessage(5000);
  const order = useRef<string[]>([]);
  const opened = useRef<string | null>(null);

  // Die API liefert zuletzt Geändertes zuerst. Solange die Seite offen ist, bleibt das Regal ruhig.
  const loaded = query.data ?? [];
  const fresh = loaded.filter(list => !order.current.includes(list.id)).map(list => list.id);
  if (fresh.length) order.current = [...fresh, ...order.current];
  const lists = [...loaded]
    .sort((a, b) => order.current.indexOf(a.id) - order.current.indexOf(b.id))
    .map(list => withPending(list, actions));

  const requested = params.get('liste');
  const selected = lists.find(list => list.id === requested) ?? lists[0] ?? null;
  const open = selected?.items.filter(item => !item.isCompleted) ?? [];
  const countFor = (person: string) => open.filter(item => !person || (item.assignedTo?.id ?? 'shared') === person).length;
  const activeFilter = filter && countFor(filter) > 0 ? filter : '';

  const select = (id: string) => {
    if (id === selected?.id) return;
    actions.flush();
    opened.current = null;
    setFilter('');
    setParams({ liste: id }, { replace: true });
  };

  // Jemand anderes hat die offene Liste gelöscht.
  const vanished = query.isSuccess && opened.current !== null && !loaded.some(list => list.id === opened.current);
  useEffect(() => {
    if (vanished) setNotice('Diese Liste gibt es nicht mehr.');
    opened.current = selected?.id ?? null;
  }, [selected?.id, setNotice, vanished]);

  return {
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isAdult,
    user,
    members: (family.data ?? []).filter(member => member.isActive),
    lists,
    openCount: lists.reduce((sum, list) => sum + list.items.filter(item => !item.isCompleted).length, 0),
    selected,
    select,
    /** Vor dem eigenen Löschen, damit kein Hinweis erscheint. */
    forget: () => { opened.current = null; },
    open,
    shown: open.filter(item => !activeFilter || (item.assignedTo?.id ?? 'shared') === activeFilter),
    done: (selected?.items ?? []).filter(item => item.isCompleted).sort((a, b) => (b.completedAt ?? '9').localeCompare(a.completedAt ?? '9')),
    filter: activeFilter,
    setFilter,
    countFor,
    notice,
  };
}

export type ListsView = ReturnType<typeof useListsView>;
