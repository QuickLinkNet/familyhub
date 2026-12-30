import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { connectCallRelay, disconnectCallRelay, getCallRelay } from '../api/callRelayApi';
import type { CallRelayStatus } from '../types/callRelay';

const callRelayKey = ['admin', 'call-relay'] as const;

export const useCallRelay = () => useQuery({ queryKey: callRelayKey, queryFn: ({ signal }) => getCallRelay(signal) });

/** Verbinden und Trennen antworten beide mit dem neuen Stand. */
function useRelayChange<T>(mutationFn: (input: T) => Promise<CallRelayStatus>) {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSuccess: status => client.setQueryData(callRelayKey, status) });
}

export const useConnectCallRelay = () => useRelayChange(connectCallRelay);
export const useDisconnectCallRelay = () => useRelayChange<void>(disconnectCallRelay);
