import { useState } from 'react';

/** Beenden mit kurzer Rückfrage an Ort und Stelle, danach gilt es sofort. */
export function useEndLink(onEnd: () => Promise<unknown>) {
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const confirm = async () => {
    setFailed(false);
    try {
      await onEnd();
    } catch {
      setFailed(true);
    }
    setAsking(false);
  };
  return { asking, failed, ask: () => setAsking(true), keep: () => setAsking(false), confirm };
}
