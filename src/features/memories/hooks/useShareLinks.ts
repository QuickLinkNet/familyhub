import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createMemoryAlbumShare, createMemoryShare, getAllMemoryShares, getMemoryAlbumShares, getMemoryShares, revokeMemoryAlbumShare, revokeMemoryShare, updateMemoryAlbumShare, updateMemoryShare } from '../api/memoryApi';
import type { MemoryAlbumShareInput, ShareLinkInput } from '../types/memory';

/** `['memory-shares']` trifft die Übersicht und jedes einzelne Album. */
const albumLinks = ['memory-shares'] as const;
const familyLinks = ['memory-album-shares'] as const;

function useLinkMutation<T, R>(mutationFn: (input: T) => Promise<R>, queryKey: readonly string[]) {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey }) });
}

/** Links für genau ein Album. */
export const useMemoryShares = (eventId: string, enabled: boolean) => useQuery({ queryKey: [...albumLinks, eventId], queryFn: ({ signal }) => getMemoryShares(eventId, signal), enabled });
export const useAllMemoryShares = (enabled: boolean) => useQuery({ queryKey: [...albumLinks, 'alle'], queryFn: ({ signal }) => getAllMemoryShares(signal), enabled });
export const useCreateMemoryShare = () => useLinkMutation((share: { eventId: string; input: ShareLinkInput }) => createMemoryShare(share.eventId, share.input), albumLinks);
export const useUpdateMemoryShare = () => useLinkMutation((share: { eventId: string; id: string; input: ShareLinkInput }) => updateMemoryShare(share.eventId, share.id, share.input), albumLinks);
export const useRevokeMemoryShare = () => useLinkMutation((share: { eventId: string; id: string }) => revokeMemoryShare(share.eventId, share.id), albumLinks);

/** Familienlinks für alle oder mehrere Alben. */
export const useMemoryAlbumShares = (enabled: boolean) => useQuery({ queryKey: familyLinks, queryFn: ({ signal }) => getMemoryAlbumShares(signal), enabled });
export const useCreateMemoryAlbumShare = () => useLinkMutation((input: MemoryAlbumShareInput) => createMemoryAlbumShare(input), familyLinks);
export const useUpdateMemoryAlbumShare = () => useLinkMutation((share: { id: string; input: MemoryAlbumShareInput }) => updateMemoryAlbumShare(share.id, share.input), familyLinks);
export const useRevokeMemoryAlbumShare = () => useLinkMutation((id: string) => revokeMemoryAlbumShare(id), familyLinks);
