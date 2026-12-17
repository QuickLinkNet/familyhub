import { useState } from 'react';
import { errorMessage } from '../utils/errorMessage';
import { useTimedMessage } from './useTimedMessage';

interface ActionTexts<T> {
  /** Meldung nach dem Erfolg, ohne Text bleibt es still. */
  success?: string | ((result: T) => string);
  /** Meldung, falls der Server keine eigene schickt. */
  failure: string;
}

export type RunAction = <T>(work: () => Promise<T>, texts: ActionTexts<T>) => Promise<boolean>;

/** Führt eine Aktion aus und hält ihr Ergebnis als kurze Meldung bereit. Anzeige über `UndoToast`. */
export function useActionFeedback() {
  const [message, setMessage] = useTimedMessage(6000);
  const [isError, setIsError] = useState(false);
  const show = (text: string, error = false) => { setIsError(error); setMessage(text); };
  const run: RunAction = async (work, { success, failure }) => {
    setMessage(null);
    try {
      const result = await work();
      if (success) show(typeof success === 'string' ? success : success(result));
      return true;
    } catch (cause) {
      show(errorMessage(cause, failure), true);
      return false;
    }
  };
  return { message, isError, show, run };
}
