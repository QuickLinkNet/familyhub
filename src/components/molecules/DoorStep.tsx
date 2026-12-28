import type { ReactNode } from 'react';
import { CheckRounded } from '@mui/icons-material';

interface DoorStepProps {
  number: number;
  title: string;
  note: string;
  done?: boolean;
  /** Knopf rechts, solange der Schritt offen ist. */
  children?: ReactNode;
}

/** Ein Schritt in der Liste an der Haustür: Nummer, was zu tun ist, erledigt mit Häkchen. */
export function DoorStep({ number, title, note, done = false, children }: DoorStepProps) {
  return (
    <li>
      <i className={done ? 'is-done' : undefined} aria-hidden="true">{done ? <CheckRounded /> : number}</i>
      <p><strong>{title}</strong><small>{note}</small></p>
      {done ? <em>Fertig</em> : children}
    </li>
  );
}
