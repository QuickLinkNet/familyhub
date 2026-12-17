import { useState } from 'react';
import { useMediaFilter } from '../hooks/useAlbumView';
import type { MemoryMedia } from '../types/memory';
import { MediaFilter, MediaGrid } from './MediaGrid';
import { MediaViewer } from './MediaViewer';

interface SharedGalleryProps {
  title: string;
  media: MemoryMedia[];
  mediaUrl: (id: string) => string;
}

/** Fotos und Videos hinter einem geteilten Link, ohne jede Verwaltung. */
export function SharedGallery({ title, media, mediaUrl }: SharedGalleryProps) {
  const filter = useMediaFilter(media);
  const mixed = media.some(item => item.kind === 'IMAGE') && media.some(item => item.kind === 'VIDEO');
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <div className="fh-album-page">
      {mixed && <MediaFilter filter={filter} />}
      <MediaGrid filter={filter} onOpen={setOpenId} mediaUrl={mediaUrl} />
      {openId && <MediaViewer title={title} media={filter.visible} activeId={openId} onMove={setOpenId} onClose={() => setOpenId(null)} mediaUrl={mediaUrl} />}
    </div>
  );
}
