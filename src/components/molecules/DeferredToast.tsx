import type { ReactNode } from 'react';
import { UndoToast } from './UndoToast';

interface DeferredToastProps {
  /** Ergebnis von `useUndoable`. */
  deferred: { error: string | null; seconds: number; undo: () => void; setPaused: (paused: boolean) => void };
  message: ReactNode;
}

/** Rückgängig-Hinweis und Fehlermeldung zu `useUndoable`. */
export function DeferredToast({ deferred, message }: DeferredToastProps) {
  return (
    <>
      {message && <UndoToast message={message} seconds={deferred.seconds} onUndo={deferred.undo} onPauseChange={deferred.setPaused} />}
      {deferred.error && <UndoToast message={deferred.error} onUndo={() => undefined} error />}
    </>
  );
}
