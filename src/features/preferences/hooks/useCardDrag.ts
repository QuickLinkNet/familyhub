import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

interface Drag<T> { id: T; startX: number; startY: number; moving: boolean }

/**
 * Karten in einem Raster ziehen. Mit der Maus an der ganzen Karte, mit dem Finger nur am Griff,
 * damit die Seite weiter scrollt. Karten brauchen `data-card`.
 */
export function useCardDrag<T extends string>(ids: T[], onDrop: (ids: T[]) => void) {
  const [order, setOrder] = useState<T[] | null>(null);
  const [dragging, setDragging] = useState<T | null>(null);
  const justDragged = useRef(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const start = (event: ReactPointerEvent, id: T, byHandle: boolean) => {
    if (event.button !== 0 || (event.pointerType !== 'mouse' && !byHandle)) return;
    const drag: Drag<T> = { id, startX: event.clientX, startY: event.clientY, moving: false };
    let current = ids;
    justDragged.current = false;

    const move = (moved: PointerEvent) => {
      if (!drag.moving && Math.hypot(moved.clientX - drag.startX, moved.clientY - drag.startY) < 6) return;
      drag.moving = true;
      justDragged.current = true;
      setDragging(id);
      const over = document.elementFromPoint(moved.clientX, moved.clientY)?.closest<HTMLElement>('[data-card]')?.dataset.card as T | undefined;
      if (!over || over === id || !current.includes(over)) return;
      const target = current.indexOf(over);
      current = current.filter(other => other !== id);
      current.splice(target, 0, id);
      setOrder(current);
    };
    const finish = (commit: boolean) => {
      stop.current?.();
      if (commit && drag.moving && current.join() !== ids.join()) onDrop(current);
    };
    const up = () => finish(true);
    const cancel = () => finish(false);
    const escape = (pressed: KeyboardEvent) => { if (pressed.key === 'Escape') cancel(); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', escape);
    stop.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', escape);
      stop.current = null;
      setOrder(null);
      setDragging(null);
    };
  };

  /** Der Klick nach dem Ziehen zählt nicht als Antippen. */
  const ignoreClick = () => {
    const ignore = justDragged.current;
    justDragged.current = false;
    return ignore;
  };

  return { order: order ?? ids, dragging, start, ignoreClick };
}
