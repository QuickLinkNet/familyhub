import { apiAssetUrl, apiDelete, apiGet, apiPost, apiPut, apiUpload } from '../../../services/apiClient';
import type { MemoryEvent, MemoryEventDetails, MemoryEventInput } from '../types/memory';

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
export const memoryMediaUrl = (id: string) => apiAssetUrl(`/memory-media/${id}`);
