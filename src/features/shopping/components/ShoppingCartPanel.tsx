import { CleaningServicesRounded, LockRounded, ShoppingBagRounded } from '@mui/icons-material';
import { Button, Stack, Typography } from '@mui/material';
import type { ShoppingItem } from '../types/shopping';
import type { ListAccent } from '../utils/shoppingPresentation';
import { ShoppingItemRow } from './ShoppingItemRow';

interface ShoppingCartPanelProps {
  items: ShoppingItem[];
  accent: ListAccent;
  canManage: boolean;
  onClear: () => void;
  onDelete: (item: ShoppingItem) => void;
  onToggled: (item: ShoppingItem) => void;
}

export function ShoppingCartPanel({ items, accent, canManage, onClear, onDelete, onToggled }: ShoppingCartPanelProps) {
  if (!items.length) return null;
  return (
    <Stack className="fh-shopping-cart-panel" component="section" aria-labelledby="shopping-cart-title" gap={1.25}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <Stack direction="row" alignItems="center" gap={1}><ShoppingBagRounded className="fh-shopping-panel-icon" /><Typography id="shopping-cart-title" component="h2">Im Wagen</Typography><Typography>{items.length}</Typography></Stack>
        {canManage ? <Button size="small" startIcon={<CleaningServicesRounded />} onClick={onClear}>Erledigte entfernen</Button> : <Typography className="fh-shopping-lock-hint"><LockRounded /> Ausräumen kann ein Elternteil.</Typography>}
      </Stack>
      <Stack role="list" gap={.75} className="fh-shopping-cart-items">
        {items.map(item => <ShoppingItemRow key={item.id} item={item} accent={accent} variant="done" onDelete={() => onDelete(item)} onToggled={onToggled} />)}
      </Stack>
    </Stack>
  );
}
