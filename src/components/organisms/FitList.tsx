import { Box } from '@mui/material';
import { Children, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

interface FitListProps {
  children: ReactNode;
  /** Text für den Rest, der nicht mehr hineinpasst. */
  more?: (hidden: number) => string;
  className?: string;
}

const moreHeight = 34;

/** Liste ohne Scrollen: zeigt nur, was in die Höhe passt, und nennt den Rest. */
export function FitList({ children, more = hidden => `+${hidden} weitere`, className }: FitListProps) {
  const box = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);
  const [visible, setVisible] = useState(items.length);

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return undefined;
    const measure = () => {
      const top = element.getBoundingClientRect().top;
      const bottoms = [...element.querySelectorAll<HTMLElement>(':scope > [data-fit]')].map(item => item.getBoundingClientRect().bottom - top);
      const height = element.clientHeight;
      const all = bottoms.length === 0 || bottoms[bottoms.length - 1] <= height + 1;
      setVisible(all ? bottoms.length : Math.max(1, bottoms.filter(bottom => bottom <= height - moreHeight).length));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.querySelectorAll(':scope > [data-fit]').forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, [items.length]);

  const hidden = items.length - visible;
  return (
    <Box ref={box} className={`fh-fit-list${className ? ` ${className}` : ''}`}>
      {items.map((item, index) => <div key={index} data-fit style={index >= visible ? { visibility: 'hidden' } : undefined}>{item}</div>)}
      {hidden > 0 && <p>{more(hidden)}</p>}
    </Box>
  );
}
