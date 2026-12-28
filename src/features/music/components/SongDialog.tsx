import { Button } from '@mui/material';
import { useState } from 'react';
import { CountedField } from '../../../components/molecules/CountedField';
import { ConfirmDialog } from '../../../components/organisms/ConfirmDialog';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import type { FamilyMember } from '../../family/types/familyMember';
import { useDeleteSong, useUpdateSong } from '../hooks/useSongs';
import type { Song } from '../types/song';
import { listenersToSave, SongListeners } from './SongListeners';

/** Titel ändern, jemand anderem geben oder löschen. */
export function SongDialog({ song, kids, onClose }: { song: Song; kids: FamilyMember[]; onClose: () => void }) {
  const update = useUpdateSong();
  const remove = useDeleteSong();
  const [title, setTitle] = useState(song.title);
  const [listeners, setListeners] = useState(song.memberIds.length ? song.memberIds : kids.map(kid => kid.id));
  const [asking, setAsking] = useState(false);
  const failure = update.error ?? remove.error;
  if (asking) {
    return <ConfirmDialog eyebrow="Lied löschen" title={song.title} text="Das Lied verschwindet aus FamilyHub, auch für die Kinder. In Suno bleibt es." confirmLabel="Löschen" pending={remove.isPending}
      onConfirm={() => remove.mutate(song.id, { onSuccess: onClose, onError: () => setAsking(false) })} onClose={() => setAsking(false)} />;
  }
  return (
    <ResponsiveDialog
      open
      width={520}
      eyebrow="Musik"
      title="Lied bearbeiten"
      onClose={onClose}
      onSubmit={() => update.mutate({ id: song.id, input: { title: title.trim(), memberIds: listenersToSave(kids, listeners) } }, { onSuccess: onClose })}
      error={failure ? errorMessage(failure, 'Das hat nicht geklappt.') : null}
      actions={<>
        <Button className="is-start" color="error" onClick={() => setAsking(true)}>Löschen</Button>
        <Button type="submit" variant="contained" disabled={!title.trim() || update.isPending}>{update.isPending ? 'Wird gespeichert …' : 'Speichern'}</Button>
      </>}
    >
      <CountedField id="song-title" label="Titel" value={title} maxLength={80} onChange={setTitle} />
      <SongListeners kids={kids} value={listeners} onChange={setListeners} />
    </ResponsiveDialog>
  );
}
