import { AddRounded } from '@mui/icons-material';
import { Button, Stack } from '@mui/material';
import type { ShoppingList } from '../types/shopping';
import { paletteAccent } from '../../../theme/paletteAccent';

interface ShoppingListTabsProps {
  lists: ShoppingList[];
  selectedId: string;
  canManage: boolean;
  onSelect: (id: string) => void;
  onCreate: () => void;
}

export function ShoppingListTabs({ lists, selectedId, canManage, onSelect, onCreate }: ShoppingListTabsProps) {
  const moveTab = (index: number, direction: number) => {
    const next = (index + direction + lists.length) % lists.length;
    onSelect(lists[next].id);
    document.getElementById(`shopping-tab-${lists[next].id}`)?.focus();
  };
  return (
    <Stack className="fh-shopping-list-tabs" direction="row" gap={1} role="tablist" aria-label="Einkaufslisten">
      {lists.map(list => {
        const accent = paletteAccent(list.color);
        const open = list.items.filter(item => !item.isChecked).length;
        const selected = list.id === selectedId;
        return (
          <Button
            key={list.id}
            className={`fh-shopping-list-tab${selected ? ' is-selected' : ''}`}
            role="tab"
            id={`shopping-tab-${list.id}`}
            tabIndex={selected ? 0 : -1}
            aria-selected={selected}
            aria-controls={`shopping-panel-${list.id}`}
            onClick={() => onSelect(list.id)}
            onKeyDown={event => {
              if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); moveTab(lists.indexOf(list), 1); }
              if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); moveTab(lists.indexOf(list), -1); }
              if (event.key === 'Home') { event.preventDefault(); moveTab(lists.indexOf(list), -lists.indexOf(list)); }
              if (event.key === 'End') { event.preventDefault(); moveTab(lists.indexOf(list), lists.length - 1 - lists.indexOf(list)); }
            }}
            startIcon={<span aria-hidden="true">{list.icon}</span>}
            style={accent.css}
          >
            <span>{list.name}</span>
            <span className="fh-shopping-tab-count" aria-label={`${open} offene Artikel`}>{open}</span>
          </Button>
        );
      })}
      {canManage && <Button className="fh-shopping-list-add" onClick={onCreate} startIcon={<AddRounded />}>Liste</Button>}
    </Stack>
  );
}
