import { useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from 'react';

/** `over` ist das Feld unter der Karte, `null` heißt daneben. */
export interface CardDrag<T> { item: T; x: number; y: number; over: string | null }

/** Ab so viel Bewegung ist es Ziehen und kein Tippen mehr. */
const threshold = 8;
/** Macht ein Element zum Ablegefeld. Der Name kommt beim Loslassen wieder heraus. */
export const dropTarget = (name: string) => ({ 'data-card-drop': name });
const fieldAt = (event: PointerEvent) => document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-card-drop]')?.dataset.cardDrop ?? null;

/** Karte mit Maus oder Finger auf ein Feld ziehen. Tippen bleibt möglich, Escape bricht ab. */
export function useCardDrag<T>(onDrop: (item: T, field: string) => void) {
  const [drag, setDrag] = useState<CardDrag<T> | null>(null);
  const dragged = useRef(false);
  const latestDrop = useRef(onDrop);
  latestDrop.current = onDrop;

  const start = (item: T, down: ReactPointerEvent) => {
    if (down.button !== 0) return;
    dragged.current = false;
    const move = (event: PointerEvent) => {
      if (!dragged.current && Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY) < threshold) return;
      dragged.current = true;
      setDrag({ item, x: event.clientX, y: event.clientY, over: fieldAt(event) });
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('keydown', cancel);
      setDrag(null);
    };
    const end = (event: PointerEvent) => {
      const field = dragged.current ? fieldAt(event) : null;
      stop();
      if (field !== null) latestDrop.current(item, field);
    };
    const cancel = (event: KeyboardEvent) => { if (event.key === 'Escape') stop(); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('keydown', cancel);
  };

  return {
    drag,
    handlers: (item: T) => ({
      onPointerDown: (event: ReactPointerEvent) => start(item, event),
      // Nach dem Ziehen folgt noch ein Klick auf die Karte, der soll nichts öffnen.
      onClickCapture: (event: MouseEvent) => {
        if (!dragged.current) return;
        dragged.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    }),
  };
}

export type DragHandlers<T> = ReturnType<typeof useCardDrag<T>>['handlers'];
