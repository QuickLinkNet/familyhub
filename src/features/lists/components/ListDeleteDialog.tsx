import { DeleteOutlineRounded } from '@mui/icons-material';
import { Button, Typography } from '@mui/material';
import { useState } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { useDeleteFamilyList } from '../hooks/useFamilyLists';
import type { FamilyList } from '../types/familyList';

const audience = { FAMILY: ' für die ganze Familie', ADULTS: ' für alle Erwachsenen', PRIVATE: '' };

/** Löschen einer Liste lässt sich nicht zurücknehmen, deshalb ist „Behalten“ der Hauptknopf. */
export function ListDeleteDialog({ list, onClose, onBeforeDelete }: { list: FamilyList; onClose: () => void; onBeforeDelete: () => void }) {
  const remove = useDeleteFamilyList();
  const [error, setError] = useState<string | null>(null);
  const count = list.items.length;
  const confirm = async () => {
    setError(null);
    onBeforeDelete();
    try {
      await remove.mutateAsync(list.id);
      onClose();
    } catch (cause) {
      setError(errorMessage(cause, 'Die Liste konnte nicht gelöscht werden.'));
    }
  };
  return (
    <ResponsiveDialog
      open
      width={500}
      eyebrow="Listen"
      title="Liste löschen?"
      error={error}
      onClose={onClose}
      actions={<>
        <Button className="is-start" color="error" startIcon={<DeleteOutlineRounded />} disabled={remove.isPending} onClick={() => void confirm()}>Löschen</Button>
        <Button variant="contained" autoFocus disabled={remove.isPending} onClick={onClose}>Behalten</Button>
      </>}
    >
      <Typography color="text.secondary">
        „{list.name}“ verschwindet{count > 0 && ` mit ${count === 1 ? 'einem Punkt' : `allen ${count} Punkten`}`}{audience[list.visibility]}. Das lässt sich nicht rückgängig machen.
      </Typography>
    </ResponsiveDialog>
  );
}
