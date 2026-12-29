import { apiGet, apiPut } from '../../../services/apiClient';
import type { EarnedGame } from './earnedGames';

export const getOpenGames = (signal?: AbortSignal) => apiGet<EarnedGame[]>('/games/unlocked', signal);
export const getMemberUnlocks = (memberId: string, signal?: AbortSignal) => apiGet<EarnedGame[]>(`/family-members/${memberId}/game-unlocks`, signal);
export const setMemberUnlock = (memberId: string, game: EarnedGame, unlocked: boolean) => apiPut<EarnedGame[]>(`/family-members/${memberId}/game-unlocks/${game}`, { unlocked });
