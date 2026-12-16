import { useState } from 'react';
import { useTimedMessage } from './useTimedMessage';

/** In die Zwischenablage kopieren. `copied` bleibt kurz gesetzt, damit der Knopf „Kopiert“ zeigen kann. */
export function useCopy() {
  const [copied, setCopied] = useTimedMessage(1800);
  const [failed, setFailed] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setFailed(false);
      setCopied(text);
    } catch {
      setFailed(true);
    }
  };
  return { copied: copied !== null, failed, copy };
}
