import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { deleteSong, getSongs, updateSong, uploadSong } from '../api/musicApi';
import { musicPlayer } from '../player/useMusicPlayer';
import type { Song, SongInput } from '../types/song';
import { readDuration } from '../utils/songFiles';

/** Jede Person hat ihre eigene Liste, deshalb steht sie im Schlüssel. */
function useSongsKey() {
  const { user } = useCurrentUser();
  return ['songs', user?.id] as const;
}

export function useSongs() {
  const queryKey = useSongsKey();
  const query = useQuery({ queryKey, queryFn: ({ signal }) => getSongs(signal) });
  const { data } = query;
  useEffect(() => { if (data) musicPlayer.refresh(data); }, [data]);
  return query;
}

function useSongMutation<T>(mutationFn: (input: T) => Promise<Song[]>) {
  const client = useQueryClient();
  const queryKey = useSongsKey();
  return useMutation({ mutationFn, onSuccess: songs => client.setQueryData(queryKey, songs) });
}

export const useUploadSong = () => useSongMutation(async ({ file, memberIds }: { file: File; memberIds: string[] }) => uploadSong(file, memberIds, await readDuration(file)));
export const useUpdateSong = () => useSongMutation(({ id, input }: { id: string; input: SongInput }) => updateSong(id, input));

export function useDeleteSong() {
  const client = useQueryClient();
  const queryKey = useSongsKey();
  return useMutation({
    mutationFn: deleteSong,
    onSuccess: (_, id) => client.setQueryData<Song[]>(queryKey, songs => songs?.filter(song => song.id !== id))
  });
}
