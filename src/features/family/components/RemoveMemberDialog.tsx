import { DeleteOutlineRounded, PauseCircleOutlineRounded } from '@mui/icons-material';
import { Button, Typography } from '@mui/material';
import { useState } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { useDeleteFamilyMember } from '../hooks/useFamilyMembers';
import type { FamilyMember } from '../types/familyMember';

interface RemoveMemberDialogProps { member: FamilyMember; onClose: () => void; onRemoved: () => void; onPause: () => void }

/** Entfernen lässt sich nicht zurücknehmen, deshalb ist Pausieren der Hauptknopf. */
export function RemoveMemberDialog({ member, onClose, onRemoved, onPause }: RemoveMemberDialogProps) {
  const remove = useDeleteFamilyMember();
  const [error, setError] = useState<string | null>(null);
  const confirm = async () => {
    setError(null);
    try {
      await remove.mutateAsync(member.id);
      onRemoved();
    } catch (cause) {
      setError(errorMessage(cause, 'Die Person konnte nicht entfernt werden.'));
    }
  };
  return (
    <ResponsiveDialog
      open
      width={500}
      eyebrow="Familie"
      title={`${member.name} entfernen?`}
      error={error}
      onClose={onClose}
      actions={<>
        <Button className="is-start" color="error" startIcon={<DeleteOutlineRounded />} disabled={remove.isPending} onClick={() => void confirm()}>Entfernen</Button>
        {member.isActive && <Button autoFocus disabled={remove.isPending} onClick={onClose}>Abbrechen</Button>}
        <Button variant="contained" disabled={remove.isPending} onClick={member.isActive ? onPause : onClose}>{member.isActive ? 'Pausieren' : 'Behalten'}</Button>
      </>}
    >
      <Typography color="text.secondary" fontWeight={600}>{member.name} verschwindet aus der Familie und kann sich nicht mehr anmelden. Das lässt sich nicht rückgängig machen.</Typography>
      {member.isActive && <p className="fh-form-hint"><PauseCircleOutlineRounded /> Nur für eine Weile? Dann pausiere das Profil. Alle Daten bleiben erhalten.</p>}
    </ResponsiveDialog>
  );
}
