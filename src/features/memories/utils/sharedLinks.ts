import type { MemoryAlbumShare, MemoryEvent, MemoryShare } from '../types/memory';

/** Ein geteilter Link, wie ihn die Übersicht zeigt: Familienlink oder Link für ein Album. */
export type SharedLink = { title: string; note: string; pictureIds: string[] } & (
  | { kind: 'family'; link: MemoryAlbumShare }
  | { kind: 'album'; link: MemoryShare; album: MemoryEvent }
);

const onlyThis = 'Nur dieses Album';

/** Ein Album zeigt seinen eigenen Stapel, mehrere legen je ihr oberstes Bild dazu. */
const pile = (albums: MemoryEvent[]) => (albums.length === 1 ? albums[0].pictureIds : albums.flatMap(album => album.pictureIds.slice(0, 1)).slice(0, 3));

function describe(chosen: MemoryEvent[]) {
  if (!chosen.length) return { title: 'Kein Album mehr', note: 'Die ausgewählten Alben sind gelöscht' };
  if (chosen.length === 1) return { title: chosen[0].title, note: onlyThis };
  return { title: `${chosen.length} Alben`, note: chosen.map(album => album.title).join(', ') };
}

function familyLink(link: MemoryAlbumShare, albums: MemoryEvent[]): SharedLink {
  if (link.scope === 'ALL') return { kind: 'family', link, title: 'Alle Alben', note: 'Neue Alben sind gleich mit dabei', pictureIds: pile(albums) };
  const chosen = albums.filter(album => link.eventIds.includes(album.id));
  return { kind: 'family', link, ...describe(chosen), pictureIds: pile(chosen) };
}

/** Alle Links zusammen, neueste zuerst. Links ohne bekanntes Album fallen weg. */
export function sharedLinks(albums: MemoryEvent[], family: MemoryAlbumShare[], single: MemoryShare[]): SharedLink[] {
  const ofAlbums = single.flatMap((link): SharedLink[] => {
    const album = albums.find(entry => entry.id === link.eventId);
    return album ? [{ kind: 'album', link, album, title: album.title, note: onlyThis, pictureIds: album.pictureIds }] : [];
  });
  return [...family.map(link => familyLink(link, albums)), ...ofAlbums].sort((a, b) => b.link.createdAt.localeCompare(a.link.createdAt));
}
