import { DeleteOutlineRounded, EditRounded } from '@mui/icons-material';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';

interface EntryRowProps {
  title: string;
  note?: string | null;
  /** Kästchen, Schloss oder Symbol links. */
  leading: ReactNode;
  chips?: ReactNode;
  /** Zuständige Person rechts. */
  person?: ReactNode;
  tone?: 'overdue' | 'important' | 'waiting';
  done?: boolean;
  describedBy?: string;
  onOpen?: () => void;
  /** Leertaste. Ohne Angabe öffnet sie wie Enter. */
  onToggle?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const isControl = (target: EventTarget) => Boolean((target as HTMLElement).closest('button,input,a'));

/** Eine Zeile zum Abhaken: Aufgaben, Haushalt, Listen. Die ganze Zeile öffnet die Einzelheiten. */
export function EntryRow({ title, note, leading, chips, person, tone, done, describedBy, onOpen, onToggle, onEdit, onDelete }: EntryRowProps) {
  const onKeyDown = (event: KeyboardEvent) => {
    if (isControl(event.target)) return;
    const action = { Enter: onOpen, ' ': onToggle ?? onOpen, Delete: onDelete }[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };
  const onClick = (event: MouseEvent) => { if (!isControl(event.target)) onOpen?.(); };
  return (
    <Stack
      className={`fh-entry${tone ? ` is-${tone}` : ''}${done ? ' is-done' : ''}`}
      direction="row"
      alignItems="center"
      gap={1.2}
      {...(onOpen && { role: 'button', tabIndex: 0 })}
      aria-describedby={describedBy}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      {leading}
      <Box className="fh-entry-body">
        <Typography className="fh-entry-title">{title}</Typography>
        {note && <Typography className="fh-entry-note">{note}</Typography>}
        {chips && <Box className="fh-chip-row">{chips}</Box>}
      </Box>
      {(onEdit || onDelete) && (
        <Stack className="fh-entry-actions" direction="row">
          {onEdit && <IconButton aria-label={`${title} bearbeiten`} onClick={onEdit}><EditRounded /></IconButton>}
          {onDelete && <IconButton aria-label={`${title} löschen`} onClick={onDelete}><DeleteOutlineRounded /></IconButton>}
        </Stack>
      )}
      {person && <Stack className="fh-entry-person" alignItems="center" gap={0.25}>{person}</Stack>}
    </Stack>
  );
}
