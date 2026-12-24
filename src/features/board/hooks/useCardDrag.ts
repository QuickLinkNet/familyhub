import { useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from 'react';

export interface CardDrag<T> { item: T; x: number; y: number; over: boolean }

/** Ab so viel Bewegung ist es Ziehen und kein Tippen mehr. */
const threshold = 8;
export const dropTarget = { 'data-board-drop': '' };
const isOver = (event: PointerEvent) => Boolean(document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-board-drop]'));

/** Karte mit Maus oder Finger auf die Tafel ziehen. Tippen bleibt möglich, Escape bricht ab. */
export function useCardDrag<T>(onDrop: (item: T) => void) {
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
      setDrag({ item, x: event.clientX, y: event.clientY, over: isOver(event) });
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('keydown', cancel);
      setDrag(null);
    };
    const end = (event: PointerEvent) => {
      const drop = dragged.current && isOver(event);
      stop();
      if (drop) latestDrop.current(item);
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
