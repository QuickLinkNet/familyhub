import { useState } from 'react';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import { errorMessage } from '../../../utils/errorMessage';
import type { MemoryMedia } from '../types/memory';
import { useDeleteMemoryMedia, useMemoryEvent, useSetMemoryEventCover } from './useMemories';

export type MediaKind = 'ALL' | MemoryMedia['kind'];

/** Filter und Zahlen eines Albums. Auch für die öffentlichen Freigaben. */
export function useMediaFilter(media: MemoryMedia[]) {
  const [kind, setKind] = useState<MediaKind>('ALL');
  return { kind, setKind, all: media, visible: kind === 'ALL' ? media : media.filter(item => item.kind === kind) };
}

/** Ein Album mit Löschen auf Zeit und Titelbild. */
export function useAlbumView(eventId: string) {
  const query = useMemoryEvent(eventId);
  const remove = useDeleteMemoryMedia();
  const cover = useSetMemoryEventCover();
  const [coverError, setCoverError] = useTimedMessage();
  const removing = useUndoable<MemoryMedia>({ commit: media => remove.mutateAsync(media.id), failure: 'Das konnte nicht gelöscht werden.' });

  const media = (query.data?.media ?? []).filter(item => !removing.marked.has(item.id));
  const filter = useMediaFilter(media);
  const coverId = media.some(item => item.id === query.data?.coverMediaId) ? query.data?.coverMediaId ?? null : null;

  return {
    album: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    media,
    filter,
    coverId,
    /** Ohne gewähltes Titelbild liegt das neueste Foto oben. */
    pictureId: coverId ?? media.find(item => item.kind === 'IMAGE')?.id ?? null,
    toggleCover: async (item: MemoryMedia) => {
      removing.flush();
      setCoverError(null);
      try {
        await cover.mutateAsync({ id: eventId, mediaId: item.id === coverId ? null : item.id });
      } catch (cause) {
        setCoverError(errorMessage(cause, 'Das Titelbild konnte nicht geändert werden.'));
      }
    },
    coverError,
    removing,
  };
}
