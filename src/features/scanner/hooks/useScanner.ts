import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { shoppingQueryKey } from '../../shopping/hooks/useShopping';
import { getScanner, sendScan, undoScan } from '../api/scannerApi';

export const scannerQueryKey = ['scanner'] as const;

/** Nach jedem Scan stimmen Liste, „scannt gerade“ und „oft leer“ nicht mehr. */
export function useRefreshScanner() {
  const client = useQueryClient();
  return () => Promise.all([client.invalidateQueries({ queryKey: shoppingQueryKey }), client.invalidateQueries({ queryKey: scannerQueryKey })]);
}

/** Wer gerade scannt und was oft leer geht. Während eines Scans schaut der Bildschirm öfter nach. */
export function useScannerOverview(idleMs = 8_000) {
  const client = useQueryClient();
  const query = useQuery({ queryKey: scannerQueryKey, queryFn: ({ signal }) => getScanner(signal), refetchInterval: current => (current.state.data?.live ? Math.min(3_000, idleMs) : idleMs) });
  const scannedAt = query.data?.live?.at;
  useEffect(() => { if (scannedAt) void client.invalidateQueries({ queryKey: shoppingQueryKey }); }, [client, scannedAt]);
  return query;
}

export function useSendScan() {
  const refresh = useRefreshScanner();
  return useMutation({ mutationFn: sendScan, onSuccess: refresh });
}

export function useUndoScan() {
  const refresh = useRefreshScanner();
  return useMutation({ mutationFn: undoScan, onSettled: refresh });
}
