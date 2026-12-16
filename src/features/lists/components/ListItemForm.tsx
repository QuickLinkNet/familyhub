import { DeleteOutlineRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { CountedField } from '../../../components/molecules/CountedField';
import { FormField } from '../../../components/molecules/FormField';
import { PersonPicker } from '../../../components/molecules/PersonPicker';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import type { FamilyMember } from '../../family/types/familyMember';
import { useUpdateFamilyListItem } from '../hooks/useFamilyLists';
import type { FamilyListItem } from '../types/familyList';

interface ListItemFormProps {
  item: FamilyListItem;
  listName: string;
  members: FamilyMember[];
  onClose: () => void;
  onDelete: () => void;
}

export function ListItemForm({ item, listName, members, onClose, onDelete }: ListItemFormProps) {
  const update = useUpdateFamilyListItem();
  const [title, setTitle] = useState(item.title);
  const [note, setNote] = useState(item.note ?? '');
  const [personId, setPersonId] = useState(item.assignedTo?.id ?? '');
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (update.isPending) return;
    setError(null);
    try {
      await update.mutateAsync({ id: item.id, item: { title: title.trim(), note: note.trim(), assignedToMemberId: personId || null } });
      onClose();
    } catch (cause) {
      setError(errorMessage(cause, 'Der Punkt konnte nicht gespeichert werden.'));
    }
  };

  return (
    <ResponsiveDialog
      open
      eyebrow={listName}
      title="Punkt bearbeiten"
      error={error}
      onClose={onClose}
      onSubmit={() => void save()}
      actions={<>
        <Button className="is-start" color="error" startIcon={<DeleteOutlineRounded />} disabled={update.isPending} onClick={onDelete}>Löschen</Button>
        <Button disabled={update.isPending} onClick={onClose}>Abbrechen</Button>
        <Button variant="contained" type="submit" disabled={update.isPending || !title.trim()}>{update.isPending ? 'Wird gespeichert …' : 'Speichern'}</Button>
      </>}
    >
      <CountedField id="list-item-title" label="Was?" maxLength={120} value={title} onChange={setTitle} />
      <CountedField id="list-item-note" label="Notiz" optional multiline maxLength={300} value={note} onChange={setNote} />
      <FormField label="Wer kümmert sich?">
        <PersonPicker label="Wer kümmert sich?" nobody="Gemeinsam" people={members} value={personId} onChange={setPersonId} />
      </FormField>
    </ResponsiveDialog>
  );
}
