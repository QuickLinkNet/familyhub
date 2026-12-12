import { AddRounded } from '@mui/icons-material';
import { Badge, Button, Stack } from '@mui/material';
import type { ShoppingList } from '../types/shopping';
import { listAccent } from '../utils/shoppingPresentation';

interface ShoppingListTabsProps {
  lists: ShoppingList[];
  selectedId: string;
  canManage: boolean;
  onSelect: (id: string) => void;
  onCreate: () => void;
}

export function ShoppingListTabs({ lists, selectedId, canManage, onSelect, onCreate }: ShoppingListTabsProps) {
  return (
    <Stack className="fh-shopping-list-tabs" direction="row" gap={1} role="tablist" aria-label="Einkaufslisten">
      {lists.map(list => {
        const accent = listAccent(list.color);
        const open = list.items.filter(item => !item.isChecked).length;
        const selected = list.id === selectedId;
        return (
          <Badge key={list.id} badgeContent={open} className={selected ? 'is-selected' : ''}>
            <Button
              className="fh-shopping-list-tab"
              role="tab"
              aria-selected={selected}
              onClick={() => onSelect(list.id)}
              startIcon={<span aria-hidden="true">{list.icon}</span>}
              style={accent.css}
            >
              <span>{list.name}</span>
            </Button>
          </Badge>
        );
      })}
      {canManage && <Button className="fh-shopping-list-add" onClick={onCreate} startIcon={<AddRounded />}>Liste</Button>}
    </Stack>
  );
}
