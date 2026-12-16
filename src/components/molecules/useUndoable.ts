import { useEffect, useState } from 'react';
import { errorMessage } from '../../utils/errorMessage';
import { useDeferredAction } from './useDeferredAction';

interface UndoableOptions<T> {
  delayMs?: number;
  commit: (action: T) => Promise<unknown>;
  /** Meldung, falls der Server keine eigene schickt. */
  failure: string;
}

const errorVisibleMs = 8000;

/**
 * Abhaken oder Löschen mit Rückgängig-Frist: `marked` enthält alles, was in der Ansicht schon als erledigt gilt,
 * bis der Server geantwortet hat. Anzeige über `DeferredToast`.
 */
export function useUndoable<T extends { id: string }>({ delayMs, commit, failure }: UndoableOptions<T>) {
  const [marked, setMarked] = useState<ReadonlyMap<string, T>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const unmark = (action: T) => setMarked(current => new Map([...current].filter(([id]) => id !== action.id)));
  const deferred = useDeferredAction<T>({
    delayMs,
    commit: async action => { await commit(action); unmark(action); },
    restore: unmark,
    onError: cause => setError(errorMessage(cause, failure)),
  });
  useEffect(() => {
    if (!error) return undefined;
    const timer = window.setTimeout(() => setError(null), errorVisibleMs);
    return () => window.clearTimeout(timer);
  }, [error]);
  const request = (action: T) => {
    setError(null);
    setMarked(current => new Map(current).set(action.id, action));
    deferred.request(action);
  };
  return { ...deferred, request, marked, error };
}
