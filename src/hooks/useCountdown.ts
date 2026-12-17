import { useEffect, useState } from 'react';

const minute = 60_000;

/**
 * Minuten bis zu einem Zeitpunkt. Passt die Frist nicht zur längsten möglichen Dauer, geht die Uhr
 * des Geräts falsch: Dann gibt es keine Minuten, und nur der Server entscheidet über das Ende.
 */
export function useCountdown(expiresAt: string | undefined, longestMinutes: number) {
  const [now, setNow] = useState(() => Date.now());
  const [start] = useState(now);
  const end = expiresAt ? Date.parse(expiresAt) : Number.NaN;
  const reliable = end > start && end - start <= (longestMinutes + 1) * minute;
  useEffect(() => {
    if (!reliable) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [reliable]);
  const left = end - now;
  return {
    minutes: reliable && left >= minute ? Math.floor(left / minute) : null,
    soon: reliable && left > 0 && left < minute,
    expired: reliable && left <= 0,
  };
}
