import type { ReactNode } from 'react';
import type { PaletteAccent } from '../../../theme/paletteAccent';
import { categoryMeta } from '../constants/categories';
import type { ShoppingItem } from '../types/shopping';
import { ShoppingItemRow } from './ShoppingItemRow';

interface ShoppingCategorySectionProps {
  category: ShoppingItem['category'];
  items: ShoppingItem[];
  accent: PaletteAccent;
  editingId: string | null;
  onOpen: (item: ShoppingItem) => void;
  onToggled: (item: ShoppingItem) => void;
  onToggleError: (cause: unknown) => void;
  renderEditor: (item: ShoppingItem) => ReactNode;
}

export function ShoppingCategorySection({ category, items, accent, editingId, onOpen, onToggled, onToggleError, renderEditor }: ShoppingCategorySectionProps) {
  const { icon, label } = categoryMeta[category];
  return (
    <section className="fh-shopping-category-section" aria-labelledby={`shopping-category-${category}`}>
      <h2 id={`shopping-category-${category}`}><span aria-hidden="true">{icon}</span>{label}<small>{items.length}</small></h2>
      <ul>
        {items.map(item => (
          <li key={item.id}>{editingId === item.id ? renderEditor(item) : <ShoppingItemRow item={item} accent={accent} onOpen={() => onOpen(item)} onToggled={onToggled} onToggleError={onToggleError} />}</li>
        ))}
      </ul>
    </section>
  );
}
