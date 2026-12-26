import { ImageOutlined } from '@mui/icons-material';
import type { CSSProperties, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import type { MediaUrl, MemoryEvent } from '../types/memory';
import { longDate, memoriesLabel } from '../utils/albumText';
import { PhotoPile } from './PhotoPrint';

/** Fest nach Position, damit beim Laden nichts springt. */
const turns = [-2.2, 1.6, -1.1, 2.1, -1.7, 1.3];

interface AlbumStackProps extends Pick<LinkProps, 'to' | 'state'> {
  album: MemoryEvent;
  index: number;
  date: ReactNode;
  mediaUrl: MediaUrl;
}

/** Ein Album als Stapel Papierabzüge mit handgeschriebenem Titel. */
export function AlbumStack({ album, index, date, mediaUrl, ...link }: AlbumStackProps) {
  return (
    <Link
      {...link}
      className="fh-album"
      title={album.title}
      aria-label={`${album.title}, ${longDate(album.eventDate)}, ${memoriesLabel(album.mediaCount)}`}
      style={{ '--turn': `${turns[index % turns.length]}deg` } as CSSProperties}
    >
      <span className={`fh-album-stack${album.mediaCount > 1 && album.pictureIds.length < 2 ? ' has-more' : ''}`}><PhotoPile sources={album.pictureIds.map(id => mediaUrl(id, 480))}>{album.title}</PhotoPile></span>
      <span className="fh-album-facts">{date}<span>{album.mediaCount > 0 && <ImageOutlined />}{album.mediaCount || 'noch leer'}</span></span>
    </Link>
  );
}
