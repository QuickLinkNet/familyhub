import { apiAssetUrl, apiDelete, apiGet, apiPut, apiUpload } from '../../../services/apiClient';
import type { Song, SongInput } from '../types/song';

export const getSongs = (signal?: AbortSignal) => apiGet<Song[]>('/songs', signal);
export const updateSong = (id: string, input: SongInput) => apiPut<Song[]>(`/songs/${id}`, input);
export const deleteSong = (id: string) => apiDelete<void>(`/songs/${id}`);
export const songAudioUrl = (id: string) => apiAssetUrl(`/songs/${id}/audio`);
export const songCoverUrl = (id: string) => apiAssetUrl(`/songs/${id}/cover`);

export const uploadSong = (file: File, memberIds: string[], duration: number | null) => {
  const form = new FormData();
  form.append('song', file);
  form.append('memberIds', JSON.stringify(memberIds));
  if (duration) form.append('duration', String(duration));
  return apiUpload<Song[]>('/songs', form);
};
