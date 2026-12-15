import { apiDelete, apiGet, apiPost, apiPut } from '../../../services/apiClient';
import type { CreateTaskInput, Task } from '../types/task';

export const getTasks = (signal?: AbortSignal) => apiGet<Task[]>('/tasks', signal);
export const createTask = (input: CreateTaskInput) => apiPost<Task>('/tasks', input);
export const completeTask = (id: string) => apiPost<Task>(`/tasks/${id}/complete`, {});
export const verifyTask = (id: string) => apiPost<Task>(`/tasks/${id}/verify`, {});
export const updateTask = (id: string, input: CreateTaskInput) => apiPut<Task>(`/tasks/${id}`, input);
export const deleteTask = (id: string) => apiDelete<void>(`/tasks/${id}`);
