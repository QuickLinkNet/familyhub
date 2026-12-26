import { apiAssetUrl, apiDelete, apiGet, apiPost, apiPut, apiUpload } from '../../../services/apiClient';
import type { MediaSize, MemoryAlbumShare, MemoryAlbumShareInput, MemoryAlbumShareView, MemoryEvent, MemoryEventDetails, MemoryEventInput, MemoryShare, MemoryShareView, ShareLinkInput } from '../types/memory';

export const getMemoryEvents = (signal?: AbortSignal) => apiGet<MemoryEvent[]>('/memory-events', signal);
export const getMemoryEvent = (id: string, signal?: AbortSignal) => apiGet<MemoryEventDetails>(`/memory-events/${id}`, signal);
export const createMemoryEvent = (input: MemoryEventInput) => apiPost<MemoryEvent[]>('/memory-events', input);
export const updateMemoryEvent = (id: string, input: MemoryEventInput) => apiPut<MemoryEvent[]>(`/memory-events/${id}`, input);
export const setMemoryEventCover = (id: string, mediaId: string | null) => apiPut<MemoryEventDetails>(`/memory-events/${id}/cover`, { mediaId });
export const deleteMemoryEvent = (id: string) => apiDelete<void>(`/memory-events/${id}`);

export const uploadMemoryMedia = async (eventId: string, file: File) => {
  const formData = new FormData();
  formData.append('media', file);
  return apiUpload<MemoryEventDetails>(`/memory-events/${eventId}/media`, formData);
};

export const deleteMemoryMedia = (id: string) => apiDelete<void>(`/memory-media/${id}`);
/** Ohne Größe das Original; 480 für Raster und Abzüge, 1600 für Banner und Vollbild (der Server verkleinert). */
const sized = (size?: MediaSize) => (size ? `?size=${size}` : '');
export const memoryMediaUrl = (id: string, size?: MediaSize) => apiAssetUrl(`/memory-media/${id}${sized(size)}`);
export const getAllMemoryShares = (signal?: AbortSignal) => apiGet<MemoryShare[]>('/memory-shares', signal);
export const getMemoryShares = (eventId: string, signal?: AbortSignal) => apiGet<MemoryShare[]>(`/memory-events/${eventId}/shares`, signal);
export const createMemoryShare = (eventId: string, input: ShareLinkInput) => apiPost<MemoryShare>(`/memory-events/${eventId}/shares`, input);
export const updateMemoryShare = (eventId: string, shareId: string, input: ShareLinkInput) => apiPut<MemoryShare>(`/memory-events/${eventId}/shares/${shareId}`, input);
export const revokeMemoryShare = (eventId: string, shareId: string) => apiDelete<void>(`/memory-events/${eventId}/shares/${shareId}`);
export const getMemoryShare = (token: string, signal?: AbortSignal) => apiGet<MemoryShareView>(`/memory-shares/${encodeURIComponent(token)}`, signal);
export const unlockMemoryShare = (token: string, pin: string) => apiPost<MemoryShareView>(`/memory-shares/${encodeURIComponent(token)}/unlock`, { pin });
export const sharedMemoryMediaUrl = (token: string, id: string, size?: MediaSize) => apiAssetUrl(`/memory-shares/${encodeURIComponent(token)}/media/${encodeURIComponent(id)}${sized(size)}`);
export const getMemoryAlbumShares = (signal?: AbortSignal) => apiGet<MemoryAlbumShare[]>('/memory-album-shares', signal);
export const createMemoryAlbumShare = (input: MemoryAlbumShareInput) => apiPost<MemoryAlbumShare>('/memory-album-shares', input);
export const updateMemoryAlbumShare = (id: string, input: MemoryAlbumShareInput) => apiPut<MemoryAlbumShare>(`/memory-album-shares/${id}`, input);
export const revokeMemoryAlbumShare = (shareId: string) => apiDelete<void>(`/memory-album-shares/${shareId}`);
export const getMemoryAlbumShare = (token: string, signal?: AbortSignal) => apiGet<MemoryAlbumShareView>(`/memory-album-shares/${encodeURIComponent(token)}`, signal);
export const unlockMemoryAlbumShare = (token: string, pin: string) => apiPost<MemoryAlbumShareView>(`/memory-album-shares/${encodeURIComponent(token)}/unlock`, { pin });
export const getMemoryAlbumEvent = (token: string, eventId: string, signal?: AbortSignal) => apiGet<MemoryEventDetails>(`/memory-album-shares/${encodeURIComponent(token)}/events/${encodeURIComponent(eventId)}`, signal);
export const sharedMemoryAlbumMediaUrl = (token: string, id: string, size?: MediaSize) => apiAssetUrl(`/memory-album-shares/${encodeURIComponent(token)}/media/${encodeURIComponent(id)}${sized(size)}`);
