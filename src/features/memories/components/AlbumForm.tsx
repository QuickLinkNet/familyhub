import { Button, TextField } from '@mui/material';
import { useState } from 'react';
import { CountedField } from '../../../components/molecules/CountedField';
import { FormField } from '../../../components/molecules/FormField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { localDate } from '../../../utils/dates';
import { errorMessage } from '../../../utils/errorMessage';
import { useCreateMemoryEvent, useUpdateMemoryEvent } from '../hooks/useMemories';
import type { MemoryEvent, MemoryEventInput } from '../types/memory';

interface AlbumFormProps {
  /** Ohne Album wird ein neues angelegt. */
  album?: MemoryEvent;
  onClose: () => void;
  /** Bekommt nach dem Anlegen alle Alben. */
  onCreated?: (albums: MemoryEvent[]) => void;
}

export function AlbumForm({ album, onClose, onCreated }: AlbumFormProps) {
  const create = useCreateMemoryEvent();
  const update = useUpdateMemoryEvent();
  const [form, setForm] = useState<MemoryEventInput>({ title: album?.title ?? '', description: album?.description ?? '', eventDate: album?.eventDate ?? localDate() });
  const [error, setError] = useState<string | null>(null);
  const set = (change: Partial<MemoryEventInput>) => setForm(current => ({ ...current, ...change }));
  const pending = create.isPending || update.isPending;

  const save = async () => {
    if (pending) return;
    setError(null);
    const event = { ...form, title: form.title.trim(), description: form.description.trim() };
    try {
      if (album) await update.mutateAsync({ id: album.id, event });
      else onCreated?.(await create.mutateAsync(event));
      onClose();
    } catch (cause) {
      setError(errorMessage(cause, 'Das Album konnte nicht gespeichert werden.'));
    }
  };

  return (
    <ResponsiveDialog
      open
      width={640}
      eyebrow={album ? 'Album ändern' : 'Neues Album'}
      title={album ? album.title : 'Was habt ihr erlebt?'}
      error={error}
      onClose={onClose}
      onSubmit={() => void save()}
      actions={<>
        <Button disabled={pending} onClick={onClose}>Abbrechen</Button>
        <Button variant="contained" type="submit" disabled={pending || form.title.trim().length < 2 || !form.eventDate}>{pending ? 'Wird gespeichert …' : album ? 'Speichern' : 'Album anlegen'}</Button>
      </>}
    >
      <CountedField id="album-title" label="Titel" autoFocus maxLength={80} value={form.title} onChange={title => set({ title })} />
      <FormField label="Wann war das?" htmlFor="album-date"><TextField id="album-date" fullWidth required type="date" value={form.eventDate} onChange={event => set({ eventDate: event.target.value })} /></FormField>
      <CountedField id="album-description" label="Ein Satz dazu" optional multiline maxLength={500} placeholder="Zum Beispiel Ort oder Anlass" value={form.description} onChange={description => set({ description })} />
    </ResponsiveDialog>
  );
}
