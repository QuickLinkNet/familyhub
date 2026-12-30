import { apiDelete, apiGet, apiPost } from '../../../services/apiClient';
import type { KidAddress } from '../types/companion';

const path = (memberId: string) => `/auth/child-addresses/${encodeURIComponent(memberId)}`;

export const getKidAddress = (memberId: string, signal?: AbortSignal) => apiGet<KidAddress>(path(memberId), signal);
export const createKidAddress = (memberId: string) => apiPost<KidAddress>(path(memberId), {});
export const removeKidAddress = (memberId: string) => apiDelete<void>(path(memberId));
