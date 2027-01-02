import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { completeTask, createTask, deleteTask, getTasks, updateTask, verifyTask } from '../api/taskApi';
import type { CreateTaskInput } from '../types/task';

export const tasksKey = ['tasks'] as const;
export const useTasks = () => useQuery({ queryKey: tasksKey, queryFn: ({ signal }) => getTasks(signal) });
export const useCreateTask = () => { const client = useQueryClient(); return useMutation({ mutationFn: (input: CreateTaskInput) => createTask(input), onSuccess: () => refreshTasksAndRewards(client) }); };
const refreshTasksAndRewards = (client: ReturnType<typeof useQueryClient>) => {
  void client.invalidateQueries({ queryKey: tasksKey });
  void client.invalidateQueries({ queryKey: ['rewards'] });
  void client.invalidateQueries({ queryKey: ['reminders'] });
};
export const useCompleteTask = () => { const client = useQueryClient(); return useMutation({ mutationFn: (id: string) => completeTask(id), onSuccess: () => refreshTasksAndRewards(client) }); };
export const useVerifyTask = () => { const client = useQueryClient(); return useMutation({ mutationFn: (id: string) => verifyTask(id), onSuccess: () => refreshTasksAndRewards(client) }); };
export const useUpdateTask = () => { const client = useQueryClient(); return useMutation({ mutationFn: ({ id, input }: { id: string; input: CreateTaskInput }) => updateTask(id, input), onSuccess: () => refreshTasksAndRewards(client) }); };
export const useDeleteTask = () => { const client = useQueryClient(); return useMutation({ mutationFn: (id: string) => deleteTask(id), onSuccess: () => refreshTasksAndRewards(client) }); };
