import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { UndoToast } from '../../../components/molecules/UndoToast';
import type { FamilyNote } from '../types/familyNote';
import { StickyNote } from './StickyNote';

interface NoteDeleteDialogProps {
  note: FamilyNote | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function NoteDeleteDialog({ note, onCancel, onConfirm }: NoteDeleteDialogProps) {
  return (
    <Dialog open={Boolean(note)} onClose={onCancel} maxWidth="xs" fullWidth className="fh-note-delete-dialog">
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
        <Button onClick={onCancel}>Behalten</Button>
        <Button color="error" variant="contained" onClick={onConfirm}>
          Abnehmen
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function NoteUndoToast({ title, seconds, errorMessage, onUndo, onPauseChange }: NoteUndoToastProps) {
  return <UndoToast message={errorMessage ?? (title ? `„${title}“ abgenommen` : null)} seconds={seconds} error={Boolean(errorMessage)} onUndo={onUndo} onPauseChange={onPauseChange} />;
}

interface NoteUndoToastProps {
  title: string | null;
  seconds: number;
  errorMessage?: string | null;
  onUndo: () => void;
  onPauseChange?: (paused: boolean) => void;
}
