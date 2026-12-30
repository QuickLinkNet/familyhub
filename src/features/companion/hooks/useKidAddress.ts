import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createKidAddress, getKidAddress, removeKidAddress } from '../api/kidAddressApi';
import type { KidAddress } from '../types/companion';

/** Die eigene Adresse eines Kindes. Beim Schließen wird sie im Browser vergessen. */
export function useKidAddress(memberId: string) {
  const client = useQueryClient();
  const key = ['kid-address', memberId];
  const keep = (address: KidAddress) => {
    client.setQueryData(key, address);
    void client.invalidateQueries({ queryKey: ['auth-devices'] });
  };
  return {
    address: useQuery({ queryKey: key, queryFn: ({ signal }) => getKidAddress(memberId, signal), gcTime: 0 }),
    create: useMutation({ mutationFn: () => createKidAddress(memberId), onSuccess: keep }),
    remove: useMutation({ mutationFn: () => removeKidAddress(memberId), onSuccess: () => keep({ url: null, usedAt: null }) }),
  };
}
