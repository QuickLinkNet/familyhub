import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createMemoryEvent, deleteMemoryEvent, deleteMemoryMedia, getMemoryAlbumEvent, getMemoryAlbumShare, getMemoryEvent, getMemoryEvents, getMemoryShare, setMemoryEventCover, unlockMemoryAlbumShare, unlockMemoryShare, updateMemoryEvent, uploadMemoryMedia } from '../api/memoryApi';
import type { MemoryEventInput } from '../types/memory';

export const memoriesQueryKey = ['memory-events'] as const;
export const memoryEventQueryKey = (id: string) => ['memory-event', id] as const;

export const useMemoryEvents = () => useQuery({
  queryKey: memoriesQueryKey,
  queryFn: ({ signal }) => getMemoryEvents(signal),
});

export const useMemoryEvent = (id: string | undefined) => useQuery({
  queryKey: memoryEventQueryKey(id ?? ''),
  queryFn: ({ signal }) => getMemoryEvent(id as string, signal),
  enabled: Boolean(id),
});

function useMemoryMutation<T, R>(mutationFn: (input: T) => Promise<R>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: memoriesQueryKey }),
      client.invalidateQueries({ queryKey: ['memory-event'] }),
    ]),
  });
}

export const useCreateMemoryEvent = () => useMemoryMutation((input: MemoryEventInput) => createMemoryEvent(input));
export const useUpdateMemoryEvent = () => useMemoryMutation((input: { id: string; event: MemoryEventInput }) => updateMemoryEvent(input.id, input.event));
export const useSetMemoryEventCover = () => useMemoryMutation((input: { id: string; mediaId: string | null }) => setMemoryEventCover(input.id, input.mediaId));
/** Das Album selbst wird nicht neu geladen, es gibt es ja nicht mehr. */
export const useDeleteMemoryEvent = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: deleteMemoryEvent, onSuccess: () => client.invalidateQueries({ queryKey: memoriesQueryKey }) });
};
export const useUploadMemoryMedia = () => useMemoryMutation((input: { eventId: string; file: File }) => uploadMemoryMedia(input.eventId, input.file));
export const useDeleteMemoryMedia = () => useMemoryMutation((id: string) => deleteMemoryMedia(id));
const shareKey = (token: string) => ['memory-share', token] as const;
const albumShareKey = (token: string) => ['memory-album-share', token] as const;

/** Nach der richtigen PIN liegt der Inhalt in derselben Abfrage wie ohne PIN. */
function useUnlock<View>(unlock: (token: string, pin: string) => Promise<View>, keyFor: (token: string) => readonly string[]) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ token, pin }: { token: string; pin: string }) => unlock(token, pin),
    onSuccess: (view, { token }) => {
      client.setQueryData(keyFor(token), view);
      return client.resetQueries({ queryKey: ['memory-album-event', token] });
    },
  });
}

export const useMemoryShare = (token: string) => useQuery({ queryKey: shareKey(token), queryFn: ({ signal }) => getMemoryShare(token, signal), enabled: token !== '', retry: false });
export const useUnlockMemoryShare = () => useUnlock(unlockMemoryShare, shareKey);
export const useMemoryAlbumShare = (token: string) => useQuery({ queryKey: albumShareKey(token), queryFn: ({ signal }) => getMemoryAlbumShare(token, signal), enabled: token !== '', retry: false });
export const useMemoryAlbumEvent = (token: string, eventId: string | null) => useQuery({ queryKey: ['memory-album-event', token, eventId], queryFn: ({ signal }) => getMemoryAlbumEvent(token, eventId as string, signal), enabled: token !== '' && eventId !== null });
export const useUnlockMemoryAlbumShare = () => useUnlock(unlockMemoryAlbumShare, albumShareKey);
