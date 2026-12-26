import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

/** Zeilen einer Liste am Griff ziehen, mit Maus oder Finger. Die Liste ordnet sich schon während des Ziehens. */
export function useSortableList(onMove: (from: number, to: number) => void) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const latest = useRef(onMove);
  latest.current = onMove;

  const start = (index: number) => (down: ReactPointerEvent<HTMLElement>) => {
    if (down.button !== 0) return;
    down.preventDefault();
    let position = index;
    setActive(index);
    const move = (event: PointerEvent) => {
      const rows = Array.from(list.current?.children ?? []);
      const target = rows.findIndex(row => { const box = row.getBoundingClientRect(); return event.clientY >= box.top && event.clientY < box.bottom; });
      if (target < 0 || target === position) return;
      latest.current(position, target);
      position = target;
      setActive(target);
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      setActive(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };
  return { list, active, start };
}
