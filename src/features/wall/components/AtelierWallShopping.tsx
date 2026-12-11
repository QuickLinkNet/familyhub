import { ShoppingCartRounded } from '@mui/icons-material';
import { Card, CardContent, Stack, Typography } from '@mui/material';
import type { ShoppingList } from '../../shopping/types/shopping';

export function AtelierWallShopping({ lists }: { lists: ShoppingList[] }) {
  const openCount = lists.reduce((total, list) => total + list.items.filter(item => !item.isChecked).length, 0);
  return <Card className="fh-atelier-wall-card fh-atelier-wall-shopping"><CardContent>
    <Stack direction="row" alignItems="center" gap={1} mb={1.5}><span className="fh-atelier-card-icon"><ShoppingCartRounded /></span><Typography variant="h6">Einkauf</Typography></Stack>
    {lists.length === 0
      ? <Typography className="fh-atelier-wall-empty">Noch keine Einkaufsliste angelegt.</Typography>
      : <Stack direction="row" alignItems="baseline" gap={1}><Typography className="fh-atelier-wall-count">{openCount}</Typography><Typography color="text.secondary">offene Artikel</Typography></Stack>}
  </CardContent></Card>;
}
