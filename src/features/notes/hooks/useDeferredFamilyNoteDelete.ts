import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../services/apiClient';
import { useDeleteFamilyNote } from './useFamilyNotes';
import type { FamilyNote } from '../types/familyNote';

export function useDeferredFamilyNoteDelete(onRestore: (id: string) => void) {
  const remove = useDeleteFamilyNote();
  const [pending, setPending] = useState<FamilyNote | null>(null);
  const [seconds, setSeconds] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const pendingRef = useRef<FamilyNote | null>(null);
  pendingRef.current = pending;

  const send = useCallback((note: FamilyNote) => {
    remove.mutate(note.id, {
      onError: requestError => {
        onRestore(note.id);
        setError(requestError instanceof ApiError ? requestError.message : 'Der Zettel konnte nicht abgenommen werden.');
      }
    });
  }, [onRestore, remove]);

  const flush = useCallback(() => {
    const note = pendingRef.current;
    if (!note) return;
    pendingRef.current = null;
    setPending(null);
    send(note);
  }, [send]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      flush();
    };
  }, [flush]);

  useEffect(() => {
    if (!pending) return undefined;
    setSeconds(5);
    const interval = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    const timeout = window.setTimeout(() => {
      pendingRef.current = null;
      setPending(null);
      send(pending);
    }, 5000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [pending, send]);

  const request = useCallback((note: FamilyNote) => {
    setError(null);
    setPending(note);
  }, []);
  const undo = useCallback(() => {
    pendingRef.current = null;
    setPending(null);
    setError(null);
  }, []);

  return { pending, seconds, error, isPending: remove.isPending, request, undo };
}
