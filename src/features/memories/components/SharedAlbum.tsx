import { ChevronLeftRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import type { MediaUrl, MemoryEventDetails } from '../types/memory';
import { longDate } from '../utils/albumText';
import { CoverPicture } from './PhotoPrint';
import { SharedGallery } from './SharedGallery';

interface SharedAlbumProps {
  album: MemoryEventDetails;
  mediaUrl: MediaUrl;
  /** Nur im Familienalbum: zurück zu allen Alben. */
  onBack?: () => void;
}

/** Ein Album für Gäste. */
export function SharedAlbum({ album, mediaUrl, onBack }: SharedAlbumProps) {
  const cover = album.coverMediaId ?? album.media.find(item => item.kind === 'IMAGE')?.id ?? null;
  return (
    <>
      <div className={`fh-banner fh-guest-banner${onBack ? ' has-back' : ''}`}>
        <CoverPicture src={cover && mediaUrl(cover, 1600)} />
        {onBack && <Button className="fh-banner-button" startIcon={<ChevronLeftRounded />} onClick={onBack}>Alle Alben</Button>}
        <div className="fh-banner-text">
          <small>{longDate(album.eventDate)}</small>
          <h1 title={album.title}>{album.title}</h1>
          {album.description && <p>{album.description}</p>}
        </div>
      </div>
      {album.media.length > 0
        ? <SharedGallery key={album.id} title={album.title} media={album.media} mediaUrl={mediaUrl} />
        : <div className="fh-guest-empty"><h2>Noch keine Fotos</h2><p>Schau später noch einmal vorbei, der Link bleibt derselbe.</p></div>}
    </>
  );
}
