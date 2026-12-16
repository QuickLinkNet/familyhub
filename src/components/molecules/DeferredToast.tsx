import { UndoToast } from './UndoToast';

interface DeferredToastProps {
  /** Ergebnis von `useDeferredAction`. */
  deferred: { seconds: number; undo: () => void; setPaused: (paused: boolean) => void };
  message: string | null;
  error?: string | null;
}

/** Rückgängig-Hinweis und Fehlermeldung zu `useDeferredAction`. */
export function DeferredToast({ deferred, message, error }: DeferredToastProps) {
  return (
    <>
      {message && <UndoToast key={message} message={message} seconds={deferred.seconds} onUndo={deferred.undo} onPauseChange={deferred.setPaused} />}
      {error && <UndoToast message={error} onUndo={() => undefined} error />}
    </>
  );
}
