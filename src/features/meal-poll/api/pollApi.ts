import { apiDelete, apiGet, apiPost } from '../../../services/apiClient';
import type { MealPoll, PollStartInput } from '../types/poll';

export const getPoll = (signal?: AbortSignal) => apiGet<MealPoll | null>('/meal-poll', signal);
export const startPoll = (input: PollStartInput) => apiPost<MealPoll>('/meal-poll', input);
export const votePoll = (input: { pollId: string; recipeId: string; wants: boolean }) => apiPost<MealPoll>('/meal-poll/votes', input);
export const countPoll = (pollId: string) => apiPost<MealPoll>('/meal-poll/count', { pollId });
export const chooseWinner = (input: { pollId: string; recipeId: string }) => apiPost<MealPoll>('/meal-poll/winner', input);
export const closePoll = () => apiDelete<void>('/meal-poll');
