import type { ShoppingCategory } from '../../shopping/types/shopping';

export interface Product {
  code: string;
  name: string;
  brand: string | null;
  amount: string | null;
  category: ShoppingCategory;
  photoId: string | null;
  source: 'openfoodfacts' | 'family';
}

/** add = leer, aufschreiben. check = im Laden abhaken. tap = aus „Geht bei euch oft leer“. */
export type ScanMode = 'add' | 'check' | 'tap';
export interface ScanInput { code: string; listId: string; mode: ScanMode }
export type ScanResult = 'added' | 'raised' | 'present' | 'checked' | 'missing' | 'unknown' | 'test';

export interface ScanAnswer {
  result: ScanResult;
  code: string;
  scanId: string | null;
  product: Product | null;
  item: { id: string; quantity: string | null } | null;
  /** `false`: Die Produktdatenbank war nicht erreichbar. */
  answered?: boolean;
}

export interface ScannerOverview {
  live: { member: { id: string; name: string; color: string | null }; at: string; products: Product[] } | null;
  frequent: Product[];
  testedAt: string | null;
}

/** Was in dieser Runde dazugekommen ist, je Produkt eine Zeile. */
export interface BasketEntry {
  product: Product;
  itemId: string;
  quantity: string | null;
  result: ScanResult;
  scanIds: string[];
}
