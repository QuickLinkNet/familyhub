import { useCallback, useEffect, useRef, useState } from 'react';

interface DeferredCompleteOptions {
  delayMs: number;
  commit: () => Promise<unknown>;
  onError?: (error: unknown) => void;
}

/** Optimistic completion with a reversible grace period before the API call. */
export function useDeferredComplete({ delayMs, commit, onError }: DeferredCompleteOptions) {
  const timer = useRef<number | null>(null);
  const commitRef = useRef(commit);
  const errorRef = useRef(onError);
  const [pending, setPending] = useState(false);
  const [seconds, setSeconds] = useState(Math.ceil(delayMs / 1000));

  useEffect(() => { commitRef.current = commit; }, [commit]);
  useEffect(() => { errorRef.current = onError; }, [onError]);

  const flush = useCallback(() => {
    if (timer.current === null) return;
    window.clearTimeout(timer.current);
    timer.current = null;
    setPending(false);
    void commitRef.current().catch(error => errorRef.current?.(error));
  }, []);

  const undo = useCallback(() => {
    if (timer.current === null) return;
    window.clearTimeout(timer.current);
    timer.current = null;
    setPending(false);
  }, []);

  const schedule = useCallback(() => {
    if (timer.current !== null) return;
    setPending(true);
    setSeconds(Math.ceil(delayMs / 1000));
    timer.current = window.setTimeout(flush, delayMs);
  }, [delayMs, flush]);

  useEffect(() => {
    if (!pending) return undefined;
    const interval = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    const onVisibilityChange = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', onVisibilityChange); };
  }, [flush, pending]);

  useEffect(() => () => { if (timer.current !== null) flush(); }, [flush]);

  return { pending, seconds, schedule, undo };
}
