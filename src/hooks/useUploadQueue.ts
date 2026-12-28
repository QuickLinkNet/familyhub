import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage } from '../utils/errorMessage';

export interface UploadItem {
  id: number;
  file: File;
  status: 'waiting' | 'uploading' | 'done' | 'failed';
  /** Grund bei `failed`. */
  reason?: string;
  /** Vorab abgelehnte Dateien hilft kein zweiter Versuch. */
  canRetry?: boolean;
}

interface QueuedItem<T> extends UploadItem { target: T }

interface UploadQueueOptions<T> {
  /** Grund, warum eine Datei gar nicht erst gesendet wird. */
  problem: (file: File) => string | null;
  /** `target` ist, was beim Hinzufügen dabeistand, etwa das Album. */
  send: (file: File, target: T) => Promise<unknown>;
}

let nextId = 0;

/** Warteschlange: prüft vorab, sendet nacheinander, merkt sich Fehler je Datei. */
export function useUploadQueue<T>({ problem, send }: UploadQueueOptions<T>) {
  const [items, setItems] = useState<QueuedItem<T>[]>([]);
  const queue = useRef<QueuedItem<T>[]>([]);
  const running = useRef(false);
  const busy = items.some(item => item.status === 'waiting' || item.status === 'uploading');
  const failed = items.some(item => item.status === 'failed');

  const change = useCallback((id: number, patch: Partial<UploadItem>) => setItems(current => current.map(item => (item.id === id ? { ...item, ...patch } : item))), []);

  const run = async () => {
    if (running.current) return;
    running.current = true;
    for (let item = queue.current.shift(); item; item = queue.current.shift()) {
      change(item.id, { status: 'uploading' });
      try {
        await send(item.file, item.target);
        change(item.id, { status: 'done' });
      } catch (cause) {
        change(item.id, { status: 'failed', canRetry: true, reason: errorMessage(cause, 'Hat nicht geklappt') });
      }
    }
    running.current = false;
  };

  const add = (files: Iterable<File>, target: T) => {
    const added = [...files].map<QueuedItem<T>>(file => {
      const reason = problem(file);
      return { id: nextId++, file, target, ...(reason ? { status: 'failed', reason } : { status: 'waiting' }) };
    });
    if (!added.length) return;
    setItems(current => [...current.filter(item => item.status !== 'done' || busy), ...added]);
    queue.current.push(...added.filter(item => item.status === 'waiting'));
    void run();
  };

  const retry = () => {
    const again = items.filter(item => item.canRetry && item.status === 'failed').map<QueuedItem<T>>(({ id, file, target }) => ({ id, file, target, status: 'waiting' }));
    setItems(current => current.map(item => again.find(entry => entry.id === item.id) ?? item));
    queue.current.push(...again);
    void run();
  };

  /** Bricht noch wartende Dateien ab. Läuft nichts mehr, schließt sich die Ablage. */
  const close = useCallback(() => {
    queue.current = [];
    setItems(current => current.filter(item => item.status === 'uploading'));
  }, []);

  useEffect(() => {
    if (!busy) return undefined;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy]);

  useEffect(() => {
    if (!items.length || busy || failed) return undefined;
    const timer = window.setTimeout(close, 3000);
    return () => window.clearTimeout(timer);
  }, [items, busy, failed, close]);

  return { items, busy, add, retry, close };
}

/** Was die Ablage zum Anzeigen braucht. */
export interface UploadQueue { items: UploadItem[]; busy: boolean; retry: () => void; close: () => void }
