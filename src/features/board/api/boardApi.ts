import { apiDelete, apiGet, apiPost, apiPut } from '../../../services/apiClient';
import type { BoardMark, BoardWeek, CardFace, CardMember, MagnetShape, PinInput } from '../types/board';

export const getBoard = (week: string, wall: boolean, signal?: AbortSignal) => {
  const query = new URLSearchParams({ ...(week && { week }), ...(wall && { surface: 'wall' }) }).toString();
  return apiGet<BoardWeek>(`/board${query && `?${query}`}`, signal);
};
export const pinCards = (input: PinInput) => apiPost<BoardWeek>('/board/cards', input);
export const updateCard = (id: string, input: CardFace & { members: CardMember[] }) => apiPut<BoardWeek>(`/board/cards/${id}`, input);
export const takeDownCard = (id: string) => apiDelete<void>(`/board/cards/${id}`);
export const setMark = (mark: BoardMark) => apiPost<{ points: number }>('/board/marks', mark);
export const removeMark = ({ cardId, memberId, date }: BoardMark) => apiDelete<{ points: number }>(`/board/marks/${cardId}/${memberId}/${date}`);
export const chooseMagnet = (input: { memberId: string; shape: MagnetShape }) => apiPut<BoardWeek>('/board/magnet', input);
