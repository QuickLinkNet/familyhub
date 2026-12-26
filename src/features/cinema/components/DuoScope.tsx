import type { ReactNode } from 'react';
import { duoCss } from '../../../theme/duoAccents';
import { useCinemaRoom } from '../hooks/useCinemaRoom';

/** Gibt die beiden Personenfarben an die Styles weiter. Dialoge liegen außerhalb der Seite und brauchen ihn selbst. */
export function DuoScope({ className, children }: { className?: string; children: ReactNode }) {
  const { me, partner } = useCinemaRoom();
  return <div className={`fh-duo${className ? ` ${className}` : ''}`} style={duoCss(me, partner)}>{children}</div>;
}
