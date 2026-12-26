import { apiAssetUrl, apiDelete, apiGet, apiPost, apiPut } from '../../../services/apiClient';
import type { CinemaNight, CinemaOverview, CinemaTitleDetail, NewTitle, NightFilter, ProgressStep, Provider, Suggestion, TitleKind, TitlePreview, TitleStatus } from '../types/cinema';

const title = (id: string) => `/cinema/titles/${id}`;

/** Bilder kommen vom eigenen Server, der Browser ruft keine fremde Adresse auf. */
export const cinemaImageUrl = (size: 'w92' | 'w342' | 'w1280', file: string) => apiAssetUrl(`/cinema/images/${size}/${file}`);

export const getCinema = (signal?: AbortSignal) => apiGet<CinemaOverview>('/cinema', signal);
export const refreshCinema = () => apiPost<{ updated: number }>('/cinema/refresh', {});
export const searchTitles = (query: string, signal?: AbortSignal) => apiGet<Suggestion[]>(`/cinema/search?${new URLSearchParams({ q: query })}`, signal);
export const getPreview = (kind: TitleKind, sourceId: number, signal?: AbortSignal) => apiGet<TitlePreview>(`/cinema/preview/${kind}/${sourceId}`, signal);

export const getTitle = (id: string, signal?: AbortSignal) => apiGet<CinemaTitleDetail>(title(id), signal);
export const addTitle = (input: NewTitle) => apiPost<CinemaTitleDetail>('/cinema/titles', input);
export const removeTitle = (id: string) => apiDelete<void>(title(id));
export const setWish = (id: string, urgency: number) => apiPut<CinemaTitleDetail>(`${title(id)}/wish`, { urgency });
export const setStatus = (id: string, status: TitleStatus) => apiPut<CinemaTitleDetail>(`${title(id)}/status`, { status });
export const rateTitle = (id: string, input: { score: number; sentence: string }) => apiPut<CinemaTitleDetail>(`${title(id)}/rating`, input);
export const uncoverTitle = (id: string) => apiPost<CinemaTitleDetail>(`${title(id)}/uncover`, {});
export const setProgress = (id: string, step: ProgressStep) => apiPut<CinemaTitleDetail>(`${title(id)}/progress`, step);
export const addComment = (id: string, text: string) => apiPost<CinemaTitleDetail>(`${title(id)}/comments`, { text });
export const removeComment = (id: string) => apiDelete<void>(`/cinema/comments/${id}`);
export const saveOrder = (titles: { id: string; urgency: number }[]) => apiPut<void>('/cinema/order', { titles });

export const getNight = (signal?: AbortSignal) => apiGet<CinemaNight | null>('/cinema/night', signal);
export const startNight = (input: NightFilter & { skip?: string[] }) => apiPost<CinemaNight>('/cinema/night', input);
export const voteNight = (input: { nightId: string; titleId: string; wants: boolean }) => apiPost<CinemaNight | null>('/cinema/night/votes', input);
export const closeNight = () => apiDelete<void>('/cinema/night');

export const connectSource = (token: string) => apiPut<void>('/cinema/source', { token });
export const disconnectSource = () => apiDelete<void>('/cinema/source');
export const chooseMembers = (memberIds: string[]) => apiPut<void>('/cinema/members', { memberIds });
export const getProviders = (signal?: AbortSignal) => apiGet<Provider[]>('/cinema/providers', signal);
export const saveSubscriptions = (providerIds: number[]) => apiPut<void>('/cinema/subscriptions', { providerIds });
