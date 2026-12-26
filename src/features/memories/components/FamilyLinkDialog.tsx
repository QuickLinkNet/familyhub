import { AddRounded, CheckRounded, LinkRounded } from '@mui/icons-material';
import { Button, ButtonBase } from '@mui/material';
import { useState } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { FormField } from '../../../components/molecules/FormField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { memoryMediaUrl } from '../api/memoryApi';
import { useCreateMemoryAlbumShare, useUpdateMemoryAlbumShare } from '../hooks/useMemories';
import type { MemoryAlbumShare, MemoryEvent } from '../types/memory';
import { linkValidity } from '../utils/albumText';
import { FamilyLinkRows, familyLinkButton } from './FamilyLinks';
import { LinkFields, NewLinkCard, validPin } from './LinkFields';
import { MediaImage } from './PhotoPrint';

interface FamilyLinkDialogProps {
  albums: MemoryEvent[];
  links: MemoryAlbumShare[];
  /** Vorhandene Freigabe ändern, sonst eine neue erstellen. */
  link: MemoryAlbumShare | null;
  onEdit: (link: MemoryAlbumShare) => void;
  onClose: () => void;
}

/** Ein Link für mehrere Alben. Beim Wechsel der Freigabe bekommt der Dialog einen neuen `key`. */
export function FamilyLinkDialog({ albums, links, link, onEdit, onClose }: FamilyLinkDialogProps) {
  const create = useCreateMemoryAlbumShare();
  const update = useUpdateMemoryAlbumShare();
  const [scope, setScope] = useState(link?.scope ?? 'ALL');
  const [eventIds, setEventIds] = useState<string[]>(link?.eventIds ?? []);
  const [duration, setDuration] = useState(link ? '' : '30d');
  const [pin, setPin] = useState('');
  const [removePin, setRemovePin] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pending = create.isPending || update.isPending;
  const toggle = (id: string) => setEventIds(current => (current.includes(id) ? current.filter(entry => entry !== id) : [...current, id]));

  const save = async () => {
    if (pending || url) return;
    setError(null);
    const input = { scope, eventIds: scope === 'ALL' ? [] : eventIds, pin };
    try {
      if (link) {
        await update.mutateAsync({ id: link.id, input: { ...input, removePin, ...(duration && { expiresIn: duration }) } });
        onClose();
      } else {
        setUrl((await create.mutateAsync({ ...input, expiresIn: duration })).url);
      }
    } catch (cause) {
      setError(errorMessage(cause, 'Die Freigabe konnte nicht gespeichert werden.'));
    }
  };

  return (
    <ResponsiveDialog
      open
      width={640}
      eyebrow="Familienlink"
      title={link ? 'Freigabe ändern' : 'Alben teilen'}
      error={error}
      onClose={onClose}
      onSubmit={() => void save()}
      actions={url ? undefined : <>
        <Button onClick={onClose}>Abbrechen</Button>
        <Button variant="contained" type="submit" startIcon={<LinkRounded />} disabled={pending || !validPin(pin) || (scope === 'SELECTED' && !eventIds.length)}>{pending ? 'Wird gespeichert …' : link ? 'Speichern' : familyLinkButton(scope, eventIds.length)}</Button>
      </>}
    >
      {url ? <>
        <NewLinkCard url={url} note="Ihr könnt ihn später wieder kopieren oder beenden." />
        <Button type="button" startIcon={<AddRounded />} onClick={() => setUrl(null)}>Weiteren Link erstellen</Button>
      </> : <>
        <FormField label="Was darf man sehen?">
          <ChoiceChips className="fh-segment fh-link-scope" label="Was darf man sehen?" value={scope} onChange={setScope} options={[{ value: 'ALL', label: 'Alle, auch neue' }, { value: 'SELECTED', label: 'Ausgewählte' }]} />
          {scope === 'SELECTED' && (
            <div className="fh-album-choice">
              {albums.map(album => (
                <ButtonBase key={album.id} role="checkbox" aria-checked={eventIds.includes(album.id)} onClick={() => toggle(album.id)}>
                  <MediaImage src={album.pictureIds[0] ? memoryMediaUrl(album.pictureIds[0], 480) : null} />
                  <span>{album.title}</span>
                  {eventIds.includes(album.id) && <CheckRounded />}
                </ButtonBase>
              ))}
            </div>
          )}
        </FormField>
        <LinkFields duration={duration} pin={pin} onDuration={setDuration} onPin={value => { setPin(value); setRemovePin(false); }} current={link ? linkValidity(link) : undefined} pinLabel={link?.hasPin ? 'Neue PIN' : 'PIN'} />
        {link?.hasPin && <Button type="button" color={removePin ? 'warning' : 'primary'} aria-pressed={removePin} onClick={() => { setRemovePin(!removePin); setPin(''); }}>{removePin ? 'PIN wird beim Speichern entfernt' : 'PIN entfernen'}</Button>}
      </>}
      {!link && links.length > 0 && <FamilyLinkRows links={links} onEdit={onEdit} />}
    </ResponsiveDialog>
  );
}
