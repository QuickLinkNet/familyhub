import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { sharedLinks, type SharedLink } from '../utils/sharedLinks';
import { useMemoryEvents } from './useMemories';
import { useAllMemoryShares, useMemoryAlbumShares, useRevokeMemoryAlbumShare, useRevokeMemoryShare } from './useShareLinks';

/** Familienlinks und Albumlinks an einem Ort, getrennt nach aktiv und vorbei. */
export function useSharedLinks() {
  const { isAdult } = useCurrentUser();
  const albums = useMemoryEvents();
  const family = useMemoryAlbumShares(isAdult);
  const single = useAllMemoryShares(isAdult);
  const revokeFamily = useRevokeMemoryAlbumShare();
  const revokeSingle = useRevokeMemoryShare();
  const queries = [albums, family, single];
  const links = sharedLinks(albums.data ?? [], family.data ?? [], single.data ?? []);

  return {
    isAdult,
    isLoading: queries.some(query => query.isLoading),
    isError: queries.some(query => query.isError),
    refetch: () => Promise.all(queries.map(query => query.refetch())),
    albums: albums.data ?? [],
    active: links.filter(entry => entry.link.active),
    ended: links.filter(entry => !entry.link.active),
    end: (entry: SharedLink) => (entry.kind === 'family' ? revokeFamily.mutateAsync(entry.link.id) : revokeSingle.mutateAsync({ eventId: entry.album.id, id: entry.link.id })),
  };
}
