import { useCallback, useEffect, useRef, useState } from 'react';

interface PendingToggle { id: string; completed: boolean; label: string; expiresAt: number }

export function useDeferredSchoolToggle(toggle: (id: string) => Promise<unknown>) {
  const [pending, setPending] = useState<PendingToggle[]>([]);
  const timers = useRef(new Map<string, number>());
  const pendingRef = useRef(pending);

  useEffect(() => { pendingRef.current = pending; }, [pending]);

  const commit = useCallback(async (entry: PendingToggle) => {
    const timer = timers.current.get(entry.id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(entry.id);
    setPending(current => current.filter(item => item.id !== entry.id));
    await toggle(entry.id);
  }, [toggle]);

  const schedule = useCallback((id: string, label: string, completed: boolean) => {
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
    seconds: active ? Math.max(0, Math.ceil((active.expiresAt - Date.now()) / 1000)) : 0,
  };
}
