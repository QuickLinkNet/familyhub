import { DeleteOutlineRounded } from '@mui/icons-material';
import { Button, Typography } from '@mui/material';
import { useState } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { memoryMediaUrl } from '../api/memoryApi';
import { useDeleteMemoryEvent } from '../hooks/useMemories';
import type { MemoryEvent } from '../types/memory';
import { memoriesLabel } from '../utils/albumText';
import { PhotoPrint } from './PhotoPrint';

interface DeleteAlbumDialogProps { album: MemoryEvent; pictureId: string | null; count: number; onClose: () => void; onDeleted: () => void }

/** Löscht alle Dateien darin, deshalb ist „Behalten“ vorausgewählt. */
export function DeleteAlbumDialog({ album, pictureId, count, onClose, onDeleted }: DeleteAlbumDialogProps) {
  const remove = useDeleteMemoryEvent();
  const [error, setError] = useState<string | null>(null);
  const confirm = async () => {
    setError(null);
    try {
      await remove.mutateAsync(album.id);
      onDeleted();
    } catch (cause) {
      setError(errorMessage(cause, 'Das Album konnte nicht gelöscht werden.'));
    }
  };
  return (
    <ResponsiveDialog
      open
      width={460}
      picture={<span className="fh-delete-prints" aria-hidden="true"><PhotoPrint src={null} /><PhotoPrint src={pictureId && memoryMediaUrl(pictureId, 480)} /></span>}
      title="Album wirklich löschen?"
      error={error}
      onClose={onClose}
      actions={<>
        <Button autoFocus disabled={remove.isPending} onClick={onClose}>Behalten</Button>
        <Button variant="contained" color="error" startIcon={<DeleteOutlineRounded />} disabled={remove.isPending} onClick={() => void confirm()}>Album löschen</Button>
      </>}
    >
      <Typography color="text.secondary" textAlign="center"><strong>{album.title}</strong>{count > 0 ? <> und {count === 1 ? 'die Erinnerung' : <>alle <strong>{memoriesLabel(count)}</strong></>} darin werden</> : ' wird'} gelöscht. Das lässt sich nicht rückgängig machen.</Typography>
    </ResponsiveDialog>
  );
}
