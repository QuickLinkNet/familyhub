import { apiGet } from '../../../services/apiClient';
import type { ReminderBoard } from '../types/reminder';

export const getReminders = (wall: boolean, signal?: AbortSignal) => apiGet<ReminderBoard>(`/reminders${wall ? '?surface=wall' : ''}`, signal);
