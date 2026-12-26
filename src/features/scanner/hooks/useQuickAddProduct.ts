import { useDeferredAction } from '../../../components/molecules/useDeferredAction';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import { errorMessage } from '../../../utils/errorMessage';
import type { Product } from '../types/scan';
import { useSendScan, useUndoScan } from './useScanner';

/** Antippen schreibt sofort auf, der Hinweis bietet danach den Rückweg an. */
export function useQuickAddProduct(listId: string) {
  const send = useSendScan();
  const undoScan = useUndoScan();
  const [error, setError] = useTimedMessage();
  const fail = (cause: unknown) => setError(errorMessage(cause, 'Das konnte nicht aufgeschrieben werden.'));
  const added = useDeferredAction<{ product: Product; scanId: string }>({
    commit: async () => undefined,
    restore: ({ scanId }) => undoScan.mutate(scanId, { onError: fail }),
    onError: fail,
  });
  const add = (product: Product) => {
    setError(null);
    send.mutate({ code: product.code, listId, mode: 'tap' }, { onSuccess: ({ scanId }) => { if (scanId) added.request({ product, scanId }); }, onError: fail });
  };
  return { add, pendingCode: send.isPending ? send.variables.code : null, added: { ...added, error } };
}
