import { useEffect, useRef } from 'react';

/** Fragt immer wieder nach, jeweils erst nach der letzten Antwort. Im Hintergrund seltener, das schont den Akku. */
export function usePolling(task: () => Promise<void>, intervalMs: number, enabled = true) {
  const latest = useRef(task);
  useEffect(() => { latest.current = task; }, [task]);

  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    let busy = false;
    let timer: number | undefined;
    const tick = async () => {
      if (busy) return;
      window.clearTimeout(timer);
      busy = true;
      await latest.current();
      busy = false;
      if (alive) timer = window.setTimeout(() => void tick(), document.hidden ? Math.max(intervalMs * 4, 3000) : intervalMs);
    };
    void tick();
    const wake = () => { if (!document.hidden) void tick(); };
    document.addEventListener('visibilitychange', wake);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [intervalMs, enabled]);
}
