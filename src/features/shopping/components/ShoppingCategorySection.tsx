import { Box, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { categoryMeta } from '../constants/categories';
import type { ShoppingItem } from '../types/shopping';
import type { PaletteAccent } from '../../../theme/paletteAccent';
import { ShoppingItemRow } from './ShoppingItemRow';

interface ShoppingCategorySectionProps {
  category: ShoppingItem['category'];
  items: ShoppingItem[];
  accent: PaletteAccent;
  editingId: string | null;
  onEdit: (item: ShoppingItem) => void;
  onOpen: (item: ShoppingItem) => void;
  onDelete: (item: ShoppingItem) => void;
  onToggled: (item: ShoppingItem) => void;
  onToggleError: (cause: unknown) => void;
  renderEditor: (item: ShoppingItem) => ReactNode;
}

export function ShoppingCategorySection({ category, items, accent, editingId, onEdit, onOpen, onDelete, onToggled, onToggleError, renderEditor }: ShoppingCategorySectionProps) {
  const meta = categoryMeta[category];
  return (
    <Box className="fh-shopping-category-section" component="section" aria-labelledby={`shopping-category-${category}`}>
      <Stack className="fh-shopping-category-heading" direction="row" alignItems="center" gap={1}>
        <span aria-hidden="true">{meta.icon}</span>
        <Typography id={`shopping-category-${category}`} component="h2">{meta.label}</Typography>
        <Typography component="span">{items.length}</Typography>
      </Stack>
      <Stack className="fh-shopping-category-items" role="list" gap={.75}>
        {items.map(item => (
          <Box key={item.id} role="listitem">
            {editingId === item.id ? renderEditor(item) : <ShoppingItemRow item={item} accent={accent} onEdit={() => onEdit(item)} onOpen={() => onOpen(item)} onDelete={() => onDelete(item)} onToggled={onToggled} onToggleError={onToggleError} />}
          </Box>
        ))}
      </Stack>
    </Box>
  );
}
