import { AccessTimeRounded, DeleteOutlineRounded, EditRounded, LockRounded, VisibilityOutlined } from '@mui/icons-material';
import { Button, Drawer, Stack, Typography } from '@mui/material';
import type { FamilyNote } from '../types/familyNote';
import { formatNoteTime } from '../utils/notePresentation';
import { StickyNote } from './StickyNote';

interface NoteDetailSheetProps {
  note: FamilyNote | null;
  canManage: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function NoteDetailSheet({ note, canManage, onClose, onEdit, onDelete }: NoteDetailSheetProps) {
  const expiry = note?.expiresOn
    ? new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(`${note.expiresOn}T12:00:00`))
    : null;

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
          <Typography className="fh-note-detail-fact"><AccessTimeRounded /> Angepinnt <strong>{formatNoteTime(note.createdAt)}</strong></Typography>
          <Typography className="fh-note-detail-fact"><VisibilityOutlined /> {expiry ? <>Sichtbar bis <strong>{expiry}</strong></> : 'Immer sichtbar'}</Typography>
          {canManage ? (
            <Stack direction="row" gap={1}>
              <Button fullWidth variant="outlined" startIcon={<EditRounded />} onClick={onEdit}>Bearbeiten</Button>
              <Button fullWidth color="error" variant="outlined" startIcon={<DeleteOutlineRounded />} onClick={onDelete}>Abnehmen</Button>
            </Stack>
          ) : (
            <Stack direction="row" gap={1} alignItems="center" className="fh-note-lock-hint">
              <LockRounded fontSize="small" />
              <Typography>Nur {note.createdBy.name} oder ein Elternteil kann diesen Zettel ändern.</Typography>
            </Stack>
          )}
        </Stack>
      )}
    </Drawer>
  );
}
