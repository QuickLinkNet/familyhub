import { LockRounded } from '@mui/icons-material';
import { Button, Drawer, Stack, Typography } from '@mui/material';
import type { FamilyNote } from '../types/familyNote';
import { StickyNote } from './StickyNote';

interface NoteDetailSheetProps {
  note: FamilyNote | null;
  canManage: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function NoteDetailSheet({ note, canManage, onClose, onEdit, onDelete }: NoteDetailSheetProps) {
  const date = note ? new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(note.createdAt)) : '';
  const expiry = note?.expiresOn
    ? new Intl.DateTimeFormat('de-DE', { dateStyle: 'full' }).format(new Date(`${note.expiresOn}T12:00:00`))
    : 'Sichtbar für die ganze Familie';

  return (
    <Drawer
      anchor="bottom"
      open={Boolean(note)}
      onClose={onClose}
      className="fh-note-detail-sheet"
      PaperProps={{ role: 'dialog', 'aria-label': note ? `Details für ${note.title}` : undefined }}
    >
      {note && (
        <Stack spacing={2} className="fh-note-detail-content">
          <StickyNote note={note} variant="flat" />
          <Typography color="text.secondary">Angepinnt {date}</Typography>
          <Typography color="text.secondary">{note.expiresOn ? `Sichtbar bis ${expiry}` : expiry}</Typography>
          {canManage ? (
            <Stack direction="row" gap={1}>
              <Button fullWidth variant="outlined" onClick={onEdit}>Bearbeiten</Button>
              <Button fullWidth color="error" variant="outlined" onClick={onDelete}>Abnehmen</Button>
            </Stack>
          ) : (
            <Stack direction="row" gap={1} alignItems="center" className="fh-note-lock-hint">
              <LockRounded fontSize="small" />
              <Typography>Nur die erstellende Person oder ein Elternteil kann diesen Zettel ändern.</Typography>
            </Stack>
          )}
        </Stack>
      )}
    </Drawer>
  );
}
