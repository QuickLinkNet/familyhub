import { ShoppingCartRounded } from '@mui/icons-material';
import { Card, CardContent, Stack, Typography } from '@mui/material';
import { ShoppingItemRow } from '../../shopping/components/ShoppingItemRow';
import type { ShoppingList } from '../../shopping/types/shopping';
import { listAccent } from '../../shopping/utils/shoppingPresentation';

export function AtelierWallShopping({ lists }: { lists: ShoppingList[] }) {
  const openCount = lists.reduce((total, list) => total + list.items.filter(item => !item.isChecked).length, 0);
  const active = lists[0];
  const items = active?.items.filter(item => !item.isChecked).slice(0, 3) ?? [];
  return <Card className="fh-atelier-wall-card fh-atelier-wall-shopping"><CardContent>
    <Stack direction="row" alignItems="center" gap={1} mb={1.5}><span className="fh-atelier-card-icon"><ShoppingCartRounded /></span><Typography variant="h6">Einkauf</Typography></Stack>
    {lists.length === 0
      ? <Typography className="fh-atelier-wall-empty">Noch keine Einkaufsliste angelegt.</Typography>
      : <Stack gap={1}><Stack direction="row" alignItems="baseline" gap={1}><Typography className="fh-atelier-wall-count">{openCount}</Typography><Typography color="text.secondary">offene Artikel</Typography></Stack>{active && items.map(item => <ShoppingItemRow key={item.id} item={item} variant="compact" accent={listAccent(active.color)} readOnly onDelete={() => undefined} />)}</Stack>}
  </CardContent></Card>;
}
