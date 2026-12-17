import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { MemberAvatar } from '../atoms/MemberAvatar';

interface PersonRowProps {
  person: { name: string; color?: string | null };
  title: string;
  note: string;
  /** Hinweis rechts neben dem Titel statt darunter. */
  inline?: boolean;
  highlighted?: boolean;
  /** Wert ganz rechts. */
  end?: ReactNode;
  children?: ReactNode;
}

/** Person links, rechts Titel und Hinweis. Für Seitenkarten. */
export function PersonRow({ person, title, note, inline = false, highlighted = false, end, children }: PersonRowProps) {
  return (
    <Box className={`fh-person-row${inline ? ' is-inline' : ''}${highlighted ? ' is-highlighted' : ''}`} role="listitem">
      <MemberAvatar name={person.name} color={person.color} />
      <div>
        <p><strong>{title}</strong><small>{note}</small></p>
        {children}
      </div>
      {end && <span className="fh-person-end">{end}</span>}
    </Box>
  );
}
