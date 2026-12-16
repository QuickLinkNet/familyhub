import { useCallback, useEffect, useRef, useState } from 'react';

interface PendingToggle { id: string; completed: boolean; label: string; expiresAt: number }

export function useDeferredSchoolToggle(toggle: (id: string) => Promise<unknown>) {
  const [pending, setPending] = useState<PendingToggle[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const timers = useRef(new Map<string, number>());
  const pendingRef = useRef(pending);
  const toggleRef = useRef(toggle);

  useEffect(() => { pendingRef.current = pending; }, [pending]);
  useEffect(() => { toggleRef.current = toggle; }, [toggle]);

  const commit = useCallback(async (entry: PendingToggle) => {
    const timer = timers.current.get(entry.id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(entry.id);
    setPending(current => current.filter(item => item.id !== entry.id));
    try {
      await toggleRef.current(entry.id);
    } catch (cause) {
      setErrorMessage(cause instanceof Error ? cause.message : 'Der Schuleintrag konnte nicht aktualisiert werden.');
    }
  }, []);

  const schedule = useCallback((id: string, label: string, completed: boolean) => {
    setErrorMessage(null);
    const entry = { id, label, completed, expiresAt: Date.now() + 5000 };
    const timer = window.setTimeout(() => void commit(entry), 5000);
    timers.current.set(id, timer);
    setPending(current => [...current.filter(item => item.id !== id), entry]);
  }, [commit]);

  const undo = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(id);
    setPending(current => current.filter(item => item.id !== id));
  }, []);

  useEffect(() => {
    if (!pending.length) return undefined;
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(interval);
  }, [pending.length]);

  useEffect(() => {
    const flush = () => { pendingRef.current.forEach(entry => void commit(entry)); };
    const onVisibility = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);
    return () => { document.removeEventListener('visibilitychange', onVisibility); window.removeEventListener('pagehide', flush); flush(); };
  }, [commit]);

  const active = pending.at(-1);
  return {
    schedule,
    undo,
    pending: new Map(pending.map(item => [item.id, item.completed])),
    activeId: active?.id ?? null,
    message: active ? `${active.label} ${active.completed ? 'erledigt' : 'wieder offen'}` : null,
    seconds: active ? Math.max(0, Math.ceil((active.expiresAt - now) / 1000)) : 0,
    errorMessage,
  };
}
