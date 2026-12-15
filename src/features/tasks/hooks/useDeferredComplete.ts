import { useCallback, useEffect, useRef, useState } from 'react';

interface DeferredCompleteOptions {
  delayMs: number;
  commit: () => Promise<unknown>;
  onError?: (error: unknown) => void;
}

/** Optimistic completion with a reversible grace period before the API call. */
export function useDeferredComplete({ delayMs, commit, onError }: DeferredCompleteOptions) {
  const timer = useRef<number | null>(null);
  const deadline = useRef(0);
  const remaining = useRef(delayMs);
  const pendingRef = useRef(false);
  const commitRef = useRef(commit);
  const errorRef = useRef(onError);
  const [pending, setPending] = useState(false);
  const [paused, setPausedState] = useState(false);
  const [seconds, setSeconds] = useState(Math.ceil(delayMs / 1000));

  useEffect(() => { commitRef.current = commit; }, [commit]);
  useEffect(() => { errorRef.current = onError; }, [onError]);

  const flush = useCallback(() => {
    if (!pendingRef.current) return;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    pendingRef.current = false;
    setPending(false);
    setPausedState(false);
    void commitRef.current().catch(error => errorRef.current?.(error));
  }, []);

  const undo = useCallback(() => {
    if (!pendingRef.current) return;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    pendingRef.current = false;
    remaining.current = delayMs;
    setPending(false);
    setPausedState(false);
  }, [delayMs]);

  const setPaused = useCallback((value: boolean) => {
    if (!pendingRef.current || value === paused) return;
    if (value) {
      remaining.current = Math.max(0, deadline.current - Date.now());
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
      setSeconds(Math.ceil(remaining.current / 1000));
    } else if (timer.current === null) {
      deadline.current = Date.now() + remaining.current;
      timer.current = window.setTimeout(flush, remaining.current);
    }
    setPausedState(value);
  }, [flush, paused]);

  const schedule = useCallback(() => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    remaining.current = delayMs;
    deadline.current = Date.now() + delayMs;
    setSeconds(Math.ceil(delayMs / 1000));
    setPending(true);
    timer.current = window.setTimeout(flush, delayMs);
  }, [delayMs, flush]);

  useEffect(() => {
    if (!pending) return undefined;
    const interval = window.setInterval(() => {
      if (!paused && timer.current !== null) {
        remaining.current = Math.max(0, deadline.current - Date.now());
        setSeconds(Math.ceil(remaining.current / 1000));
      }
    }, 250);
    const onVisibilityChange = () => { if (document.visibilityState === 'hidden') flush(); };
    const onPageHide = () => flush();
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [flush, paused, pending]);

  useEffect(() => () => { if (pendingRef.current) flush(); }, [flush]);

  return { pending, paused, seconds, schedule, undo, setPaused };
}
