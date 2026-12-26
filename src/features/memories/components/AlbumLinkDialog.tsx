import { useState } from 'react';
import { useCreateMemoryShare, useMemoryShares, useRevokeMemoryShare, useUpdateMemoryShare } from '../hooks/useShareLinks';
import type { MemoryEvent, MemoryShare } from '../types/memory';
import { activeFirst, linkValidity } from '../utils/albumText';
import { LinkDialog } from './LinkDialog';
import { LinkRow } from './LinkRow';

interface AlbumLinkDialogProps {
  album: MemoryEvent;
  /** Direkt diesen Link ändern. Ohne ihn erstellt man einen neuen und sieht darunter die vorhandenen. */
  link?: MemoryShare;
  onClose: () => void;
}

/** Links für genau ein Album. */
export function AlbumLinkDialog({ album, link: opened, onClose }: AlbumLinkDialogProps) {
  const create = useCreateMemoryShare();
  const update = useUpdateMemoryShare();
  const [chosen, setChosen] = useState<MemoryShare | null>(null);
  const link = opened ?? chosen;
  return (
    <LinkDialog
      key={link?.id ?? 'neu'}
      eyebrow={album.title}
      title="Album teilen"
      link={link}
      duration="7d"
      createLabel="Link erstellen"
      onSend={input => (link ? update.mutateAsync({ eventId: album.id, id: link.id, input }) : create.mutateAsync({ eventId: album.id, input }))}
      onClose={chosen ? () => setChosen(null) : onClose}
      footer={!link && <AlbumLinkRows album={album} onEdit={setChosen} />}
    />
  );
}

function AlbumLinkRows({ album, onEdit }: { album: MemoryEvent; onEdit: (link: MemoryShare) => void }) {
  const links = useMemoryShares(album.id, true).data ?? [];
  const revoke = useRevokeMemoryShare();
  if (!links.length) return null;
  return (
    <ul className="fh-link-rows" aria-label="Links zu diesem Album">
      {activeFirst(links).map(link => {
        const validity = linkValidity(link);
        return <LinkRow key={link.id} title={validity.charAt(0).toUpperCase() + validity.slice(1)} note={link.hasPin ? 'mit PIN' : 'ohne PIN'} link={link} onOpen={() => onEdit(link)} onEnd={() => revoke.mutateAsync({ eventId: album.id, id: link.id })} />;
      })}
    </ul>
  );
}
