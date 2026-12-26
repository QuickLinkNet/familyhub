import { CheckRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { useState } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { FormField } from '../../../components/molecules/FormField';
import { memoryMediaUrl } from '../api/memoryApi';
import { useCreateMemoryAlbumShare, useUpdateMemoryAlbumShare } from '../hooks/useShareLinks';
import type { MemoryAlbumShare, MemoryEvent } from '../types/memory';
import { albumsLabel } from '../utils/albumText';
import { LinkDialog } from './LinkDialog';
import { MediaImage } from './PhotoPrint';

interface FamilyLinkDialogProps {
  albums: MemoryEvent[];
  /** Vorhandene Freigabe ändern, sonst eine neue erstellen. */
  link: MemoryAlbumShare | null;
  onClose: () => void;
}

/** Ein Link für alle oder ausgewählte Alben. */
export function FamilyLinkDialog({ albums, link, onClose }: FamilyLinkDialogProps) {
  const create = useCreateMemoryAlbumShare();
  const update = useUpdateMemoryAlbumShare();
  const [scope, setScope] = useState(link?.scope ?? 'ALL');
  const [eventIds, setEventIds] = useState<string[]>(link?.eventIds ?? []);
  const toggle = (id: string) => setEventIds(current => (current.includes(id) ? current.filter(entry => entry !== id) : [...current, id]));
  const choice = { scope, eventIds: scope === 'ALL' ? [] : eventIds };

  return (
    <LinkDialog
      eyebrow="Familienlink"
      title="Alben teilen"
      link={link}
      duration="30d"
      createLabel={scope === 'ALL' ? 'Link für alle Alben erstellen' : `Link für ${albumsLabel(eventIds.length)} erstellen`}
      ready={scope === 'ALL' || eventIds.length > 0}
      onSend={input => (link ? update.mutateAsync({ id: link.id, input: { ...input, ...choice } }) : create.mutateAsync({ ...input, ...choice }))}
      onClose={onClose}
    >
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
    </LinkDialog>
  );
}
