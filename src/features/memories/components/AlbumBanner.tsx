import { ChevronLeftRounded, DeleteOutlineRounded, EditRounded, LinkRounded, MoreHorizRounded } from '@mui/icons-material';
import { Button, IconButton } from '@mui/material';
import { useState } from 'react';
import { ActionMenu } from '../../../components/organisms/ActionMenu';
import { memoryMediaUrl } from '../api/memoryApi';
import type { MemoryEvent } from '../types/memory';
import { longDate } from '../utils/albumText';
import { CoverPicture } from './PhotoPrint';

interface AlbumBannerProps {
  album: MemoryEvent;
  pictureId: string | null;
  canManage: boolean;
  onBack: () => void;
  onShare: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** Kopf eines Albums. Am Handy steht der Text unter dem Titelbild. */
export function AlbumBanner({ album, pictureId, canManage, onBack, onShare, onEdit, onDelete }: AlbumBannerProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <header className="fh-banner fh-album-banner">
      <CoverPicture src={pictureId && memoryMediaUrl(pictureId, 1600)} />
      <div className="fh-banner-bar">
        <Button className="fh-banner-button fh-compact-action" aria-label="Alle Alben" startIcon={<ChevronLeftRounded />} onClick={onBack}><span>Alle Alben</span></Button>
        {canManage && <Button className="fh-banner-button fh-compact-action" aria-label="Album teilen" startIcon={<LinkRounded />} onClick={onShare}><span>Teilen</span></Button>}
        {canManage && <IconButton className="fh-banner-button" aria-label="Album verwalten" aria-haspopup="menu" onClick={event => setAnchor(event.currentTarget)}><MoreHorizRounded /></IconButton>}
      </div>
      <div className="fh-banner-text">
        <small>{longDate(album.eventDate)}</small>
        <h1>{album.title}</h1>
        {album.description && <p>{album.description}</p>}
      </div>
      <ActionMenu
        anchor={anchor}
        eyebrow="Album"
        title={album.title}
        onClose={() => setAnchor(null)}
        actions={[
          { label: 'Titel, Datum und Text ändern', Icon: EditRounded, action: onEdit },
          { label: 'Album teilen', Icon: LinkRounded, action: onShare },
          { label: 'Album löschen', Icon: DeleteOutlineRounded, action: onDelete, danger: true },
        ]}
      />
    </header>
  );
}
