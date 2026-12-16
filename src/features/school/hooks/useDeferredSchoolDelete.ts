import { useCallback, useEffect, useRef, useState } from 'react';

type DeleteKind = 'lesson' | 'item';
interface PendingDelete { id: string; kind: DeleteKind; label: string; expiresAt: number }

export function useDeferredSchoolDelete(deleteLesson: (id: string) => Promise<unknown>, deleteItem: (id: string) => Promise<unknown>) {
  const [pending, setPending] = useState<PendingDelete[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const timers = useRef(new Map<string, number>());
  const deleteLessonRef = useRef(deleteLesson);
  const deleteItemRef = useRef(deleteItem);
  useEffect(() => { deleteLessonRef.current = deleteLesson; deleteItemRef.current = deleteItem; }, [deleteItem, deleteLesson]);
  const commit = useCallback(async (entry: PendingDelete) => {
    const timer = timers.current.get(entry.id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(entry.id);
    setPending(current => current.filter(item => item.id !== entry.id));
    try {
      await (entry.kind === 'lesson' ? deleteLessonRef.current(entry.id) : deleteItemRef.current(entry.id));
    } catch (cause) {
      setErrorMessage(cause instanceof Error ? cause.message : 'Der Schuleintrag konnte nicht gelöscht werden.');
    }
  }, []);
  const schedule = useCallback((kind: DeleteKind, id: string, label: string) => {
    setErrorMessage(null);
    const entry = { kind, id, label, expiresAt: Date.now() + 5000 } satisfies PendingDelete;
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
  const pendingRef = useRef(pending);
  useEffect(() => { pendingRef.current = pending; }, [pending]);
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
  const seconds = active ? Math.max(0, Math.ceil((active.expiresAt - now) / 1000)) : 0;
  return { schedule, undo, pendingIds: new Set(pending.map(item => item.id)), activeId: active?.id ?? null, message: active ? `${active.label} gelöscht` : null, seconds, errorMessage };
}
