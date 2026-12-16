import { useCallback, useEffect, useRef, useState } from 'react';

interface DeferredActionOptions<T> {
  delayMs?: number;
  /** Wird erst nach Ablauf aufgerufen, beim Verlassen der Seite sofort. */
  commit: (action: T) => Promise<unknown>;
  /** Macht die Änderung in der Ansicht rückgängig, auch nach einem Serverfehler. */
  restore: (action: T) => void;
  onError: (cause: unknown) => void;
}

/** Eine Aktion mit Rückgängig-Frist. Eine zweite Aktion schickt die erste sofort ab. */
export function useDeferredAction<T>(options: DeferredActionOptions<T>) {
  const { delayMs = 5000 } = options;
  const latest = useRef(options);
  latest.current = options;
  const action = useRef<T | null>(null);
  const remaining = useRef(delayMs);
  const [pending, setPending] = useState<T | null>(null);
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(Math.ceil(delayMs / 1000));

  const take = useCallback(() => {
    const current = action.current;
    action.current = null;
    setPending(null);
    setPaused(false);
    return current;
  }, []);

  const flush = useCallback(() => {
    const current = take();
    if (current === null) return;
    const { commit, restore, onError } = latest.current;
    void commit(current).catch(cause => {
      restore(current);
      onError(cause);
    });
  }, [take]);

  const undo = useCallback(() => {
    const current = take();
    if (current !== null) latest.current.restore(current);
  }, [take]);

  const request = useCallback((next: T) => {
    flush();
    action.current = next;
    remaining.current = delayMs;
    setSeconds(Math.ceil(delayMs / 1000));
    setPending(next);
  }, [delayMs, flush]);

  useEffect(() => {
    if (pending === null || paused) return undefined;
    const deadline = Date.now() + remaining.current;
    const interval = window.setInterval(() => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 250);
    const timeout = window.setTimeout(flush, remaining.current);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
      remaining.current = Math.max(0, deadline - Date.now());
    };
  }, [flush, paused, pending]);

  useEffect(() => {
    const onVisibilityChange = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flush]);

  return { pending, paused, seconds, request, undo, flush, dismiss: take, setPaused };
}
