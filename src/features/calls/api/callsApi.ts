import { apiAssetUrl, apiDelete, apiGet, apiPut, apiUpload } from '../../../services/apiClient';
import { quickRequest } from '../../../services/quickRequest';
import type { CallPerson, CallSignal, CallView, RecentCall } from '../types/call';

/** `device` steht für dieses Fenster. Eine Person kann an mehreren Geräten angemeldet sein. */
export const callsApi = {
  incoming: () => quickRequest<CallView | null>('GET', '/calls/incoming'),
  start: (memberId: string, device: string) => quickRequest<CallView>('POST', '/calls', { memberId, device }),
  show: (id: string, device: string, after: number) => quickRequest<CallView>('GET', `/calls/${id}?device=${device}&after=${after}`),
  accept: (id: string, device: string) => quickRequest<CallView>('POST', `/calls/${id}/accept`, { device }),
  signal: (id: string, device: string, signals: CallSignal[]) => quickRequest<void>('POST', `/calls/${id}/signals`, { device, signals }),
  remind: (id: string, device: string) => quickRequest<{ reached: number }>('POST', `/calls/${id}/remind`, { device }),
  end: (id: string, device: string, failed = false) => quickRequest<void>('POST', `/calls/${id}/end`, { device, failed }, { keepalive: true }),
  /** Antwortet der Vermittler nicht bald, geht es ohne ihn los. Jeder Zugang zählt auf die Freimenge, deshalb erst holen, wenn wirklich telefoniert wird. */
  relay: (id: string) => quickRequest<RTCIceServer[]>('POST', `/calls/${id}/relay`, {}, { timeoutMs: 6000 }),
};

export const getCallPeople = (signal?: AbortSignal) => apiGet<CallPerson[]>('/calls/people', signal);
export const getRecentCalls = (signal?: AbortSignal) => apiGet<RecentCall[]>('/calls/recent', signal);
export const renameForCalls = (id: string, callName: string) => apiPut<CallPerson[]>(`/calls/people/${id}`, { callName });
export const deleteCallPhoto = (id: string) => apiDelete<CallPerson[]>(`/calls/people/${id}/photo`);
export const uploadCallPhoto = (id: string, photo: Blob) => {
  const form = new FormData();
  form.append('photo', photo, 'person.jpg');
  return apiUpload<CallPerson[]>(`/calls/people/${id}/photo`, form);
};
export const callPhotoUrl = ({ id, photoId }: Pick<CallPerson, 'id' | 'photoId'>) => (photoId ? apiAssetUrl(`/calls/people/${id}/photo?v=${photoId}`) : null);
