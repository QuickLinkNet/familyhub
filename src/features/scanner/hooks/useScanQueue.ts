import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../services/apiClient';
import { sendScan } from '../api/scannerApi';
import { readQueue, writeQueue, type WaitingScan } from '../utils/scanQueue';
import { useRefreshScanner } from './useScanner';

export const isOffline = (cause: unknown) => !navigator.onLine || (cause instanceof ApiError && cause.code === 'NETWORK_ERROR');
/** Seite und Scanner teilen sich die Warteschlange, sie darf nur einmal gleichzeitig laufen. */
let isFlushing = false;

/** Ohne Netz sammelt FamilyHub die Codes und trägt sie nach, sobald es wieder da ist. */
export function useScanQueue() {
  const [queue, setQueue] = useState(readQueue);
  const refresh = useRef(useRefreshScanner());
  const update = useCallback((change: (queue: WaitingScan[]) => WaitingScan[]) => { const next = change(readQueue()); writeQueue(next); setQueue(next); }, []);

  const flush = useCallback(async () => {
    if (isFlushing || !navigator.onLine) return;
    isFlushing = true;
    try {
      let changed = false;
      for (let next = readQueue().find(scan => !scan.ask); next; next = readQueue().find(scan => !scan.ask)) {
        const { code, listId, mode } = next;
        let ask = false;
        try { ask = (await sendScan({ code, listId, mode })).result === 'unknown' && mode === 'add'; }
        catch (cause) { if (isOffline(cause)) break; }
        update(([...waiting]) => {
          const index = waiting.findIndex(scan => scan.code === code && !scan.ask);
          if (index >= 0) waiting.splice(index, 1, ...(ask && !waiting.some(scan => scan.ask && scan.code === code) ? [{ code, listId, mode, ask }] : []));
          return waiting;
        });
        changed = true;
      }
      if (changed) await refresh.current();
    } finally { isFlushing = false; }
  }, [update]);

  useEffect(() => {
    void flush();
    const onOnline = () => void flush();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [flush]);

  return {
    waiting: queue.filter(scan => !scan.ask).length,
    /** Codes, für die noch ein Name fehlt. */
    asking: queue.filter(scan => scan.ask),
    keep: (scan: WaitingScan) => update(current => [...current, scan]),
    settle: (code: string) => update(current => current.filter(scan => !(scan.ask && scan.code === code))),
    flush,
  };
}
