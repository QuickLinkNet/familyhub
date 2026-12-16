import { useRef, useState } from 'react';
import { useDeferredAction } from '../../../components/molecules/useDeferredAction';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import { errorMessage } from '../../../utils/errorMessage';
import type { FamilyList, FamilyListItem } from '../types/familyList';
import { useClearCompletedFamilyListItems, useDeleteFamilyListItem, useReopenFamilyList, useToggleFamilyListItem } from './useFamilyLists';

/**
 * Abhaken geht sofort raus, „Rückgängig“ schaltet noch einmal um.
 * Löschen, Wegräumen und Nochmal benutzen warten fünf Sekunden.
 */
export function useListActions() {
  const toggleItem = useToggleFamilyListItem();
  const remove = useDeleteFamilyListItem();
  const clear = useClearCompletedFamilyListItems();
  const reopen = useReopenFamilyList();
  const [switched, setSwitched] = useState<ReadonlyMap<string, boolean>>(new Map());
  const [toggleError, setToggleError] = useTimedMessage();
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const send = (item: FamilyListItem, completed: boolean) => {
    setToggleError(null);
    setSwitched(current => new Map(current).set(item.id, completed));
    queue.current = queue.current
      .then(() => toggleItem.mutateAsync(item.id))
      .catch(cause => {
        // Sonst würde „Rückgängig“ einen Punkt umschalten, der nie abgehakt wurde.
        checked.dismiss();
        setToggleError(errorMessage(cause, 'Der Punkt konnte nicht geändert werden.'));
      })
      .finally(() => setSwitched(current => new Map([...current].filter(([id, value]) => id !== item.id || value !== completed))));
  };
  const checked = useDeferredAction<FamilyListItem>({
    delayMs: 4000,
    commit: () => Promise.resolve(),
    restore: item => send(item, false),
    onError: () => undefined,
  });
  const removing = useUndoable<FamilyListItem>({ commit: item => remove.mutateAsync(item.id), failure: 'Der Punkt konnte nicht gelöscht werden.' });
  const tidying = useUndoable<FamilyList>({ commit: list => clear.mutateAsync(list.id), failure: 'Das Wegräumen hat nicht geklappt.' });
  const restarting = useUndoable<FamilyList>({ commit: list => reopen.mutateAsync(list.id), failure: 'Die Liste konnte nicht neu begonnen werden.' });

  /** Wartendes sofort abschicken, bevor etwas Neues beginnt. */
  const flush = () => [checked, removing, tidying, restarting].forEach(action => action.flush());
  const first = <T,>(action: (value: T) => void) => (value: T) => { flush(); action(value); };

  return {
    switched,
    checked: { ...checked, error: toggleError },
    removing,
    tidying,
    restarting,
    flush,
    check: first((item: FamilyListItem) => { send(item, true); checked.request(item); }),
    reopenItem: first((item: FamilyListItem) => send(item, false)),
    removeItem: first(removing.request),
    tidy: first(tidying.request),
    restart: first(restarting.request),
  };
}

export type ListActions = ReturnType<typeof useListActions>;
