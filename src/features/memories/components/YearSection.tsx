import { ImageOutlined } from '@mui/icons-material';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { formatDay } from '../../../utils/dates';
import { memoryMediaUrl } from '../api/memoryApi';
import type { MemoryEvent } from '../types/memory';
import { albumsLabel, longDate, memoriesLabel } from '../utils/albumText';
import { PhotoPrint } from './PhotoPrint';

/** Fest nach Position, damit beim Laden nichts springt. */
const turns = [-2.2, 1.6, -1.1, 2.1, -1.7, 1.3];

function AlbumStack({ album, index }: { album: MemoryEvent; index: number }) {
  return (
    <Link
      className="fh-album"
      to={`/memories/${album.id}`}
      state={{ fromAlbums: true }}
      aria-label={`${album.title}, ${longDate(album.eventDate)}, ${memoriesLabel(album.mediaCount)}`}
      style={{ '--turn': `${turns[index % turns.length]}deg` } as CSSProperties}
    >
      <span className={`fh-album-stack${album.mediaCount > 1 ? ' has-more' : ''}`}><PhotoPrint src={album.coverMediaId && memoryMediaUrl(album.coverMediaId)}>{album.title}</PhotoPrint></span>
      <span className="fh-album-facts">{formatDay(album.eventDate, { day: 'numeric', month: 'long' })}<span>{album.mediaCount > 0 && <ImageOutlined />}{album.mediaCount || 'noch leer'}</span></span>
    </Link>
  );
}

export function YearSection({ year, albums }: { year: string; albums: MemoryEvent[] }) {
  return (
    <section aria-label={`Alben ${year}`}>
      <header className="fh-year-head"><h2>{year}</h2><span>{albumsLabel(albums.length)}</span></header>
      <div className="fh-albums">{albums.map((album, index) => <AlbumStack key={album.id} album={album} index={index} />)}</div>
    </section>
  );
}
