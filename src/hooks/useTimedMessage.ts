import { useEffect, useState } from 'react';

/** Eine Meldung, die nach acht Sekunden von selbst verschwindet. */
export function useTimedMessage(visibleMs = 8000) {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => setMessage(null), visibleMs);
    return () => window.clearTimeout(timer);
  }, [message, visibleMs]);
  return [message, setMessage] as const;
}
