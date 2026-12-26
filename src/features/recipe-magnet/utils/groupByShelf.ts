import { shoppingCategories } from '../../shopping/constants/categories';
import type { ShoppingCategory } from '../../shopping/types/shopping';
import { shelfFor } from '../../meals/utils/shelves';

export interface ShelfGroup<T> { shelf: ShoppingCategory; entries: { item: T; index: number }[]; }

/** Zutaten in der Reihenfolge, in der man durch den Laden läuft. `index` zeigt auf die Zeile im Rezept. */
export function groupByShelf<T extends { name: string }>(items: T[]): ShelfGroup<T>[] {
  const sorted = items.map((item, index) => ({ item, index, shelf: shelfFor(item.name) }));
  return shoppingCategories
    .map(shelf => ({ shelf, entries: sorted.filter(entry => entry.shelf === shelf).map(({ item, index }) => ({ item, index })) }))
    .filter(group => group.entries.length > 0);
}
