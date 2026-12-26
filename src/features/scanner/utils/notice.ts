import type { BasketEntry, Product, ScanAnswer } from '../types/scan';

/** Die Karte unter dem Kamerabild. */
export interface ScanNotice {
  id: number;
  tone: 'good' | 'plain' | 'bad';
  title: string;
  detail: string | null;
  text: string;
  product: Product | null;
  /** Mit Rückweg: dieser Scan und die Zeile von vorher. */
  undo?: { scanId: string; itemId: string; before: BasketEntry | undefined };
}

export const productDetail = (product: Pick<Product, 'brand' | 'amount'>) => [product.brand, product.amount].filter(Boolean).join(', ') || null;
const countWord = (quantity: string | null) => quantity ?? 'Menge';

/** Was gerade passiert ist, in einem Satz. */
export function noticeText({ result, item }: ScanAnswer, listName: string): Pick<ScanNotice, 'tone' | 'text'> {
  switch (result) {
    case 'added': return { tone: 'good', text: `Steht auf „${listName}“` };
    case 'raised': return { tone: 'good', text: `Stand schon drauf, jetzt ${countWord(item?.quantity ?? null)}` };
    case 'present': return { tone: 'good', text: 'Steht schon drauf' };
    case 'checked': return { tone: 'good', text: 'Im Wagen, abgehakt' };
    case 'missing': return { tone: 'plain', text: `Steht nicht auf „${listName}“` };
    case 'test': return { tone: 'good', text: 'Dein Scanner läuft.' };
    case 'unknown': return { tone: 'plain', text: 'Hake es bitte auf der Liste ab.' };
  }
}
