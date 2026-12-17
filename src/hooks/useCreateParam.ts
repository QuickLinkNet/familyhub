import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

/** Öffnet das Formular, wenn die Seite mit `?create=1` aus dem Plus-Menü kommt, und räumt die Adresse auf. */
export function useCreateParam(ready: boolean, open: () => void) {
  const [params, setParams] = useSearchParams();
  const requested = ready && params.get('create') === '1';
  useEffect(() => {
    if (!requested) return;
    open();
    setParams({}, { replace: true });
    // `open` darf sich bei jedem Rendern ändern.
  }, [requested, setParams]);
}
