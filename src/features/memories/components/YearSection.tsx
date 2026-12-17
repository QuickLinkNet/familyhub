import { formatDay } from '../../../utils/dates';
import { memoryMediaUrl } from '../api/memoryApi';
import type { MemoryEvent } from '../types/memory';
import { albumsLabel } from '../utils/albumText';
import { AlbumStack } from './AlbumStack';

export function YearSection({ year, albums }: { year: string; albums: MemoryEvent[] }) {
  return (
    <section aria-label={`Alben ${year}`}>
      <header className="fh-year-head"><h2>{year}</h2><span>{albumsLabel(albums.length)}</span></header>
      <div className="fh-albums">
        {albums.map((album, index) => <AlbumStack key={album.id} album={album} index={index} to={`/memories/${album.id}`} state={{ fromAlbums: true }} date={formatDay(album.eventDate, { day: 'numeric', month: 'long' })} mediaUrl={memoryMediaUrl} />)}
      </div>
    </section>
  );
}
