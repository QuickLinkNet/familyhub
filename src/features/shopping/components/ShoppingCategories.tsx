import type { ComponentProps } from 'react';
import { shoppingCategories } from '../constants/categories';
import { ShoppingCategorySection } from './ShoppingCategorySection';

type ShoppingCategoriesProps = Omit<ComponentProps<typeof ShoppingCategorySection>, 'category'>;

/** Bereiche in der Reihenfolge des Ladens. Zwei Spalten füllen sich nacheinander, damit keine Lücken entstehen. */
export function ShoppingCategories({ items, ...section }: ShoppingCategoriesProps) {
  const filled = shoppingCategories.map(category => ({ category, items: items.filter(item => item.category === category) })).filter(group => group.items.length > 0);
  return <div className="fh-shopping-category-grid">{filled.map(group => <ShoppingCategorySection key={group.category} {...section} {...group} />)}</div>;
}
