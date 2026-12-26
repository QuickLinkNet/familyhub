import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

/** Ab so viel Weg nach links oder rechts gilt es. */
const enough = 96;
const flyMs = 240;

/** Eine Karte nach links (Nein) oder rechts (Ja) wischen. Pfeiltasten tun dasselbe. */
export function useSwipe(cardId: string | undefined, onDecide: (wants: boolean) => void) {
  const [offset, setOffset] = useState(0);
  const [leaving, setLeaving] = useState<boolean | null>(null);
  const start = useRef<number | null>(null);
  const timer = useRef(0);
  const latest = useRef(onDecide);
  latest.current = onDecide;

  useEffect(() => { setOffset(0); setLeaving(null); start.current = null; }, [cardId]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const decide = (wants: boolean) => {
    if (!cardId || leaving !== null) return;
    setLeaving(wants);
    timer.current = window.setTimeout(() => latest.current(wants), flyMs);
  };
  const decideNow = useRef(decide);
  decideNow.current = decide;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if ((event.target as HTMLElement).closest('input, [role="radiogroup"], iframe')) return;
      event.preventDefault();
      decideNow.current(event.key === 'ArrowRight');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const release = () => {
    if (start.current === null) return;
    start.current = null;
    if (Math.abs(offset) >= enough) decide(offset > 0);
    else setOffset(0);
  };
  return {
    offset, leaving, decide,
    handlers: {
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
        if (event.button !== 0 || leaving !== null) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = event.clientX;
      },
      onPointerMove: (event: ReactPointerEvent<HTMLElement>) => { if (start.current !== null) setOffset(event.clientX - start.current); },
      onPointerUp: release,
      onPointerCancel: () => { start.current = null; setOffset(0); },
    },
  };
}
