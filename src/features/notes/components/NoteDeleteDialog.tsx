import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { UndoToast } from '../../../components/molecules/UndoToast';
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

export function NoteUndoToast({ title, seconds, onUndo }: NoteUndoToastProps) {
  return <UndoToast message={title ? `„${title}“ abgenommen` : null} seconds={seconds} onUndo={onUndo} />;
}

interface NoteUndoToastProps {
  title: string | null;
  seconds: number;
  onUndo: () => void;
}
