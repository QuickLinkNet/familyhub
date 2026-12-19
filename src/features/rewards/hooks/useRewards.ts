import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addBonus, approveRewardRequest, createReward, declineRewardRequest, deleteReward, getRewards, redeemReward, requestReward, withdrawRewardRequest } from '../api/rewardApi';
import { remindersKey } from '../../reminders/hooks/useReminders';
import type { BonusInput, CreateRewardInput } from '../types/reward';

export const rewardsQueryKey = ['rewards'] as const;
export const useRewards = () => useQuery({ queryKey: rewardsQueryKey, queryFn: ({ signal }) => getRewards(signal) });
const dashboardMutation = <T,>(mutationFn: (input: T) => Promise<unknown>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: remindersKey });
      return client.invalidateQueries({ queryKey: rewardsQueryKey });
    },
  });
};
export const useCreateReward = () => dashboardMutation((input: CreateRewardInput) => createReward(input));
export const useAddBonus = () => dashboardMutation((input: BonusInput) => addBonus(input));
export const useRedeemReward = () => dashboardMutation((input: { id: string; memberId?: string }) => redeemReward(input.id, input.memberId));
export const useDeleteReward = () => dashboardMutation((id: string) => deleteReward(id));
export const useRequestReward = () => dashboardMutation((id: string) => requestReward(id));
export const useWithdrawRewardRequest = () => dashboardMutation((id: string) => withdrawRewardRequest(id));
export const useApproveRewardRequest = () => dashboardMutation((id: string) => approveRewardRequest(id));
export const useDeclineRewardRequest = () => dashboardMutation((input: { id: string; reason: string }) => declineRewardRequest(input.id, input.reason));
