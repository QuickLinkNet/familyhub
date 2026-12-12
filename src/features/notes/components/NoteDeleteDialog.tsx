import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import type { FamilyNote } from '../types/familyNote';
import { StickyNote } from './StickyNote';

interface NoteDeleteDialogProps {
  note: FamilyNote | null;
  pending?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function NoteDeleteDialog({ note, pending, onCancel, onConfirm }: NoteDeleteDialogProps) {
  return (
    <Dialog open={Boolean(note)} onClose={pending ? undefined : onCancel} maxWidth="sm" fullWidth>
      <DialogTitle>Zettel abnehmen?</DialogTitle>
      <DialogContent>
        <Typography mb={2}>„{note?.title}“ verschwindet für alle von der Pinnwand.</Typography>
        {note && (
          <Stack maxWidth={360} mx="auto">
            <StickyNote note={note} variant="compact" />
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={pending}>Behalten</Button>
        <Button color="error" variant="contained" onClick={onConfirm} disabled={pending}>
          Abnehmen
        </Button>
      </DialogActions>
    </Dialog>
  );
}

interface NoteUndoToastProps {
  title: string | null;
  seconds: number;
  onUndo: () => void;
}

export function NoteUndoToast({ title, seconds, onUndo }: NoteUndoToastProps) {
  if (!title) return null;
  return (
    <Stack className="fh-note-undo-toast" direction="row" alignItems="center" justifyContent="space-between" gap={2} role="status">
      <Typography>„{title}“ abgenommen · {seconds} Sekunden</Typography>
      <Button size="small" onClick={onUndo}>Rückgängig</Button>
    </Stack>
  );
}
