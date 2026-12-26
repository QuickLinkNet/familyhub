import { useEffect, useRef, useState } from 'react';
import { errorMessage } from '../../../utils/errorMessage';
import type { ShoppingCategory, ShoppingList } from '../../shopping/types/shopping';
import type { BasketEntry, Product, ScanAnswer, ScanMode } from '../types/scan';
import { addToBasket, takeFromBasket } from '../utils/basket';
import { beep } from '../utils/beep';
import { noticeText, productDetail, type ScanNotice } from '../utils/notice';
import { useSaveProduct } from './useProduct';
import { isOffline, useScanQueue } from './useScanQueue';
import { useSendScan, useUndoScan } from './useScanner';

/** So lange muss eine Packung aus dem Bild sein, bevor sie noch einmal zählt. */
const sameCodeMs = 2_000;

/** Ein Produkt, das noch niemand kennt oder das umbenannt wird. */
export interface NamingTask { code: string; product: Product | null; answered: boolean; fromQueue: boolean }
export interface ProductNaming { name: string; category: ShoppingCategory; photo: Blob | null }

/** Eine Runde mit dem Scanner: ein Produkt nach dem anderen, bis „Fertig“. */
export function useScanSession(list: ShoppingList) {
  const [mode, setMode] = useState<Exclude<ScanMode, 'tap'>>('add');
  const [basket, setBasket] = useState<BasketEntry[]>([]);
  const [notice, setNotice] = useState<ScanNotice | null>(null);
  const [naming, setNaming] = useState<NamingTask | null>(null);
  const seen = useRef(new Map<string, number>());
  const counter = useRef(0);
  const latest = useRef(basket);
  latest.current = basket;
  const queue = useScanQueue();
  const send = useSendScan();
  const undoScan = useUndoScan();
  const save = useSaveProduct();

  const show = (entry: Omit<ScanNotice, 'id'>) => { counter.current += 1; setNotice({ ...entry, id: counter.current }); };

  const accept = (answer: ScanAnswer) => {
    const { result, code, product, item, scanId } = answer;
    if (result === 'unknown' && mode === 'add') { beep('ask'); setNaming({ code, product: null, answered: answer.answered !== false, fromQueue: false }); return; }
    beep(result === 'unknown' || result === 'missing' ? 'ask' : 'found');
    const before = item ? latest.current.find(entry => entry.itemId === item.id) : undefined;
    if (result !== 'missing') setBasket(current => addToBasket(current, answer));
    show({
      ...noticeText(answer, list.name),
      title: product?.name ?? (result === 'test' ? 'Piep!' : 'Das ist noch unbekannt'),
      detail: product ? productDetail(product) : result === 'test' ? 'Der Probe-Code landet nicht auf der Liste.' : null,
      product,
      undo: scanId && item && product ? { scanId, itemId: item.id, before } : undefined,
    });
  };

  const scan = async (code: string) => {
    const input = { code, listId: list.id, mode };
    try { accept(await send.mutateAsync(input)); void queue.flush(); }
    catch (cause) {
      if (isOffline(cause)) { queue.keep(input); beep(); show({ tone: 'plain', title: 'Gemerkt', detail: null, text: 'Kein Netz. FamilyHub trägt es später nach.', product: null }); return; }
      beep('ask');
      show({ tone: 'bad', title: 'Das hat nicht geklappt', detail: null, text: errorMessage(cause, 'Halte die Packung noch einmal hin.'), product: null });
    }
  };

  /** Meldung der Kamera. Dieselbe Packung im Bild zählt nur einmal. */
  const report = (code: string) => {
    const now = Date.now();
    const last = seen.current.get(code) ?? 0;
    seen.current.set(code, now);
    if (now - last >= sameCodeMs) void scan(code);
  };

  const undo = async ({ undo: step }: ScanNotice) => {
    if (!step) return;
    setNotice(null);
    setBasket(current => takeFromBasket(current, step.itemId, step.before));
    await undoScan.mutateAsync(step.scanId).catch(() => undefined);
  };

  // Codes aus dem Funkloch, die noch niemand kennt, sind zuerst dran.
  const [next] = queue.asking;
  useEffect(() => { if (next) setNaming(current => current ?? { code: next.code, product: null, answered: true, fromQueue: true }); }, [next]);

  const finishNaming = (task: NamingTask) => { if (task.fromQueue) queue.settle(task.code); seen.current.set(task.code, Date.now()); setNaming(null); };
  const name = async (task: NamingTask, input: ProductNaming) => {
    const product = await save.mutateAsync({ code: task.code, ...input });
    finishNaming(task);
    if (task.product) setBasket(current => current.map(entry => (entry.product.code === product.code ? { ...entry, product } : entry)));
    else await scan(task.code);
  };

  return {
    mode, basket, notice, naming, waiting: queue.waiting,
    changeMode: (value: typeof mode) => { setMode(value); setNotice(null); seen.current.clear(); },
    report, undo, setBasket,
    rename: (product: Product) => { save.reset(); setNaming({ code: product.code, product, answered: true, fromQueue: false }); },
    name: { run: name, isPending: save.isPending, error: save.error, cancel: finishNaming },
  };
}

export type ScanSession = ReturnType<typeof useScanSession>;
