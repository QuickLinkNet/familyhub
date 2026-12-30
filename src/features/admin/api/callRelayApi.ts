import { apiDelete, apiGet, apiPut } from '../../../services/apiClient';
import type { CallRelayStatus } from '../types/callRelay';

export const getCallRelay = (signal?: AbortSignal) => apiGet<CallRelayStatus>('/admin/call-relay', signal);
export const connectCallRelay = (access: { keyId: string; token: string }) => apiPut<CallRelayStatus>('/admin/call-relay', access);
export const disconnectCallRelay = () => apiDelete<CallRelayStatus>('/admin/call-relay');
