import { useEffect, useRef } from 'react';

const activityEvents: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'scroll'];

function hasActiveInteraction() {
  if (document.visibilityState !== 'visible') return true;
  if (document.querySelector('.MuiModal-root, [role="dialog"], [role="menu"], [role="listbox"]')) return true;

  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return false;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName) || active.isContentEditable;
}

interface IdleTimerOptions {
  enabled?: boolean;
  timeoutMs: number;
  onIdle: () => void;
  /** Ein neuer Wert startet die Zeit neu, zum Beispiel ein Seitenwechsel. */
  resetKey?: string;
}

/** Meldet sich, wenn eine Weile niemand etwas getan hat. Offene Dialoge und Eingaben zählen als Nutzung. */
export function useIdleTimer({ enabled = true, timeoutMs, onIdle, resetKey }: IdleTimerOptions) {
  const latest = useRef(onIdle);
  latest.current = onIdle;
  useEffect(() => {
    if (!enabled) return undefined;

    let timer = 0;
    const startTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (hasActiveInteraction()) startTimer();
        else latest.current();
      }, timeoutMs);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') startTimer();
      else window.clearTimeout(timer);
    };

    activityEvents.forEach(event => window.addEventListener(event, startTimer, { passive: true }));
    document.addEventListener('visibilitychange', handleVisibility);
    startTimer();

    return () => {
      window.clearTimeout(timer);
      activityEvents.forEach(event => window.removeEventListener(event, startTimer));
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [enabled, timeoutMs, resetKey]);
}
