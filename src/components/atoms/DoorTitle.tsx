import { useEffect, useRef, type ReactNode } from 'react';

interface DoorTitleProps {
  children: ReactNode;
  /** Handschriftlicher Teil. */
  accent: string;
  /** Nach einem Wechsel der Ansicht springt der Fokus auf den Titel. */
  focus?: boolean;
}

/** Titel der Seiten ohne Navigation: Serifenschrift mit einem handschriftlichen Wort. */
export function DoorTitle({ children, accent, focus = false }: DoorTitleProps) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (focus) title.current?.focus(); }, [focus]);
  return <h1 ref={title} tabIndex={-1} className="fh-door-title">{children} <em>{accent}</em></h1>;
}
