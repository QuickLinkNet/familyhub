import { AccessTimeRounded } from '@mui/icons-material';
import { Box, ButtonBase, Chip, Stack, Typography } from '@mui/material';
import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { noteKind, noteLabel, notePaper, noteRotation, formatNoteTime } from '../utils/notePresentation';
import type { FamilyNote } from '../types/familyNote';
import { NoteActionsMenu } from './NoteActionsMenu';

interface StickyNoteProps {
  note: FamilyNote;
  canManage?: boolean;
  variant?: 'regular' | 'compact' | 'flat';
  onOpen?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  titleInput?: ReactNode;
  bodyInput?: ReactNode;
}

export function StickyNote({ note, canManage = false, variant = 'regular', onOpen, onEdit, onDelete, titleInput, bodyInput }: StickyNoteProps) {
  const [expanded, setExpanded] = useState(false);
  const paper = notePaper(note.color);
  const style = {
    '--note-paper': paper.background,
    '--note-accent': paper.accent,
    '--note-rotation': `${noteRotation(note.id)}deg`
  } as CSSProperties;
  const edited = new Date(note.updatedAt).getTime() > new Date(note.createdAt).getTime() + 1000;
  const expiry = note.expiresOn ? new Date(`${note.expiresOn}T12:00:00`) : null;
  const expiryLabel = expiry ? getExpiryLabel(expiry) : null;

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!onOpen || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    onOpen();
  };

  return (
    <Box
      component="article"
      className={`fh-note fh-note-${variant} fh-note-tone-${paper.tone}${expanded ? ' is-expanded' : ''}`}
      style={style}
      aria-labelledby={`note-title-${note.id}`}
      aria-label={noteLabel(note)}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={handleKeyDown}
    >
      {note.isImportant ? <Box className="fh-note-pin" aria-hidden="true" /> : <Box className="fh-note-tape" aria-hidden="true" />}
      <Stack className="fh-note-head" direction="row" alignItems="center" gap={1}>
        <Box className="fh-note-icon" aria-hidden="true">{note.icon}</Box>
        <Typography className="fh-note-kind" component="span">{noteKind(note.icon)}</Typography>
        {note.isImportant && <Chip className="fh-note-important" label="Wichtig" size="small" />}
        {canManage && variant === 'regular' && onEdit && onDelete && (
          <NoteActionsMenu title={note.title} onEdit={onEdit} onDelete={onDelete} />
        )}
      </Stack>
      {titleInput ?? <Typography id={`note-title-${note.id}`} className="fh-note-title" component="h2">{note.title}</Typography>}
      {bodyInput ?? <Typography className="fh-note-body" component="p">{note.body}</Typography>}
      {variant === 'regular' && note.body.length > 220 && (
        <ButtonBase className="fh-note-read-more" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
          {expanded ? 'Weniger zeigen' : 'Ganzen Zettel lesen'}
        </ButtonBase>
      )}
      <Stack className="fh-note-meta" direction="row" alignItems="center" gap={1}>
        <MemberAvatar name={note.createdBy.name} color={note.createdBy.color} className="fh-note-author-avatar" />
        <Box className="fh-note-author">
          <Typography component="span">{note.createdBy.name}</Typography>
          <Typography component="span" title={note.updatedAt || note.createdAt}>
            {formatNoteTime(note.updatedAt || note.createdAt)}{edited ? ' · bearbeitet' : ''}
          </Typography>
        </Box>
        {expiryLabel && <Chip className="fh-note-expiry" icon={<AccessTimeRounded />} label={expiryLabel} size="small" />}
      </Stack>
    </Box>
  );
}

function getExpiryLabel(expiry: Date) {
  if (expiry.toDateString() === new Date().toDateString()) return 'läuft heute ab';
  return `bis ${new Intl.DateTimeFormat('de-DE', { weekday: 'short' }).format(expiry)}`;
}
