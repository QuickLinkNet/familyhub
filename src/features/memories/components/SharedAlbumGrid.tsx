import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { formatDay } from '../../../utils/dates';
import type { MemoryEvent } from '../types/memory';
import { longDate } from '../utils/albumText';
import { AlbumStack } from './AlbumStack';

const dayAndMonth = (album: MemoryEvent) => formatDay(album.eventDate, { day: 'numeric', month: 'long' });

/** Am Handy ohne Jahr, außer zwei Alben hätten dann dasselbe Datum. */
function AlbumDate({ album, albums }: { album: MemoryEvent; albums: MemoryEvent[] }) {
  const twice = albums.some(other => other.id !== album.id && dayAndMonth(other) === dayAndMonth(album));
  if (twice) return longDate(album.eventDate);
  return <><span className="fh-only-wide">{longDate(album.eventDate)}</span><span className="fh-only-mobile">{dayAndMonth(album)}</span></>;
}

/** Alle geteilten Alben als Papierabzüge. */
export function SharedAlbumGrid({ albums, mediaUrl }: { albums: MemoryEvent[]; mediaUrl: (id: string) => string }) {
  return (
    <>
      <DoorTitle accent="da bist!">Schön, dass du</DoorTitle>
      <p className="fh-door-lead">{albums.length ? 'Such dir ein Album aus.' : 'Hier liegt noch kein Album. Schau später noch einmal vorbei.'}</p>
      <div className="fh-albums">
        {albums.map((album, index) => <AlbumStack key={album.id} album={album} index={index} to={`?album=${encodeURIComponent(album.id)}`} state={{ fromAlbums: true }} date={<span><AlbumDate album={album} albums={albums} /></span>} mediaUrl={mediaUrl} />)}
      </div>
    </>
  );
}
