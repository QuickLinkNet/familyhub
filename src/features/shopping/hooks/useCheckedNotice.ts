import { useDeferredAction } from '../../../components/molecules/useDeferredAction';
import type { ShoppingItem } from '../types/shopping';
import { useToggleShoppingItem } from './useShopping';

/** Abhaken ist schon gespeichert, der Hinweis bietet nur das Wieder-Öffnen an. Mehrere Haken sammeln sich. */
export function useCheckedNotice(onError: (cause: unknown) => void) {
  const toggle = useToggleShoppingItem();
  const reopen = async (items: ShoppingItem[]) => {
    try { for (const item of items) await toggle.mutateAsync(item.id); }
    catch (cause) { onError(cause); }
  };
  const notice = useDeferredAction<ShoppingItem[]>({ delayMs: 4000, commit: async () => undefined, restore: items => void reopen(items), onError });
  const onToggled = (item: ShoppingItem) => {
    const others = (notice.pending ?? []).filter(entry => entry.id !== item.id);
    if (!item.isChecked) notice.request([...others, item]);
    else if (notice.pending && !others.length) notice.dismiss();
    else if (others.length !== (notice.pending?.length ?? 0)) notice.request(others);
  };
  const { pending } = notice;
  const message = pending ? (pending.length === 1 ? `${pending[0].name} ist im Wagen` : `${pending.length} Artikel im Wagen`) : null;
  return { ...notice, message, onToggled };
}
