import { AddRounded, LinkRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { useCreateMemoryShare, useMemoryShares, useRevokeMemoryShare } from '../hooks/useMemories';
import type { MemoryEvent } from '../types/memory';
import { activeFirst, linkValidity } from '../utils/albumText';
import { LinkFields, NewLinkCard, validPin } from './LinkFields';
import { LinkRow } from './LinkRow';

/** Links für genau ein Album. Die Adresse gibt es nur direkt nach dem Erstellen. */
export function AlbumLinkDialog({ album, onClose }: { album: MemoryEvent; onClose: () => void }) {
  const links = useMemoryShares(album.id, true);
  const create = useCreateMemoryShare();
  const revoke = useRevokeMemoryShare();
  const [duration, setDuration] = useState('7d');
  const [pin, setPin] = useState('');
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (create.isPending || url) return;
    setError(null);
    try {
      setUrl((await create.mutateAsync({ eventId: album.id, expiresIn: duration, pin })).url);
      setPin('');
    } catch (cause) {
      setError(errorMessage(cause, 'Der Link konnte nicht erstellt werden.'));
    }
  };

  return (
    <ResponsiveDialog
      open
      width={640}
      eyebrow={album.title}
      title="Album teilen"
      error={error}
      onClose={onClose}
      onSubmit={() => void save()}
      actions={url ? undefined : <>
        <Button onClick={onClose}>Schließen</Button>
        <Button variant="contained" type="submit" startIcon={<LinkRounded />} disabled={create.isPending || !validPin(pin)}>{create.isPending ? 'Wird erstellt …' : 'Link erstellen'}</Button>
      </>}
    >
      {url ? <>
        <NewLinkCard url={url} note="Jetzt kopieren. Danach zeigen wir ihn nicht mehr an." />
        <Button type="button" startIcon={<AddRounded />} onClick={() => setUrl(null)}>Weiteren Link erstellen</Button>
      </> : <LinkFields duration={duration} pin={pin} onDuration={setDuration} onPin={setPin} />}
      {Boolean(links.data?.length) && (
        <ul className="fh-link-rows" aria-label="Links zu diesem Album">
          {activeFirst(links.data ?? []).map(link => {
            const validity = linkValidity(link);
            return <LinkRow key={link.id} title={validity.charAt(0).toUpperCase() + validity.slice(1)} note={link.hasPin ? 'mit PIN' : 'ohne PIN'} hasPin={link.hasPin} active={link.active} onEnd={() => revoke.mutateAsync({ eventId: album.id, shareId: link.id })} />;
          })}
        </ul>
      )}
    </ResponsiveDialog>
  );
}
