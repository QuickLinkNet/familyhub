import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createMemoryEvent, deleteMemoryEvent, deleteMemoryMedia, getMemoryEvent, getMemoryEvents, setMemoryEventCover, updateMemoryEvent, uploadMemoryMedia } from '../api/memoryApi';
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

function useMemoryMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (_data, input) => {
      void client.invalidateQueries({ queryKey: memoriesQueryKey });
      if (typeof input === 'string') void client.invalidateQueries({ queryKey: memoryEventQueryKey(input) });
      void client.invalidateQueries({ queryKey: ['memory-event'] });
    },
  });
}

export const useCreateMemoryEvent = () => useMemoryMutation((input: MemoryEventInput) => createMemoryEvent(input));
export const useUpdateMemoryEvent = () => useMemoryMutation((input: { id: string; event: MemoryEventInput }) => updateMemoryEvent(input.id, input.event));
export const useSetMemoryEventCover = () => useMemoryMutation((input: { id: string; mediaId: string | null }) => setMemoryEventCover(input.id, input.mediaId));
export const useDeleteMemoryEvent = () => useMemoryMutation((id: string) => deleteMemoryEvent(id));
export const useUploadMemoryMedia = () => useMemoryMutation((input: { eventId: string; file: File }) => uploadMemoryMedia(input.eventId, input.file));
export const useDeleteMemoryMedia = () => useMemoryMutation((id: string) => deleteMemoryMedia(id));
