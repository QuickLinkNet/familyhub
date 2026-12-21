import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { apiGet, apiPost } from '../../../services/apiClient';
import { calculateProgress, type ChapterId, type SafariProgress } from './safariData';

export function useSafariProgress(enabled = true) {
  const { user } = useCurrentUser();
  const client = useQueryClient();
  const key = ['safari-progress', user?.id] as const;
  const query = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => apiGet<SafariProgress>('/games/safari', signal),
    enabled: enabled && !!user,
    refetchOnMount: 'always'
  });
  const mutation = useMutation({
    mutationFn: (chapter: ChapterId) => apiPost<SafariProgress>(`/games/safari/chapters/${chapter}/complete`, {}),
    onSuccess: progress => client.setQueryData(key, progress)
  });
  return {
    progress: query.data ?? calculateProgress([]),
    loading: query.isPending && enabled,
    error: query.isError && !query.data,
    retry: query.refetch,
    complete: mutation.mutateAsync
  };
}
