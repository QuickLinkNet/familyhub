import { MoreHorizRounded } from '@mui/icons-material';
import { IconButton, LinearProgress, Stack, Typography } from '@mui/material';
import type { ShoppingList } from '../types/shopping';
import { listAccent } from '../utils/shoppingPresentation';

interface ShoppingListCardProps {
  list: ShoppingList;
  canManage: boolean;
  onDelete: () => void;
}

export function ShoppingListCard({ list, canManage, onDelete }: ShoppingListCardProps) {
  const accent = listAccent(list.color);
  const checked = list.items.filter(item => item.isChecked).length;
  const open = list.items.length - checked;
  const progress = list.items.length ? checked / list.items.length * 100 : 0;
  return (
    <Stack className="fh-shopping-list-card" style={accent.css} spacing={1.5}>
      <Stack direction="row" alignItems="center" gap={1.5}>
        <span className="fh-shopping-list-icon" aria-hidden="true">{list.icon}</span>
        <Stack minWidth={0} flex={1}>
          <Typography className="fh-shopping-card-eyebrow">Aktive Liste</Typography>
          <Typography className="fh-shopping-list-card-name" component="h2">{list.name}</Typography>
        </Stack>
        {canManage && <IconButton aria-label={`Aktionen für ${list.name}`} onClick={onDelete}><MoreHorizRounded /></IconButton>}
      </Stack>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline">
        <Stack direction="row" alignItems="baseline" gap={1}><Typography className="fh-shopping-open-count">{open}</Typography><Typography color="text.secondary">fehlen noch</Typography></Stack>
        <Typography color="text.secondary">{checked} von {list.items.length} im Wagen</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={progress} aria-label={`${checked} von ${list.items.length} erledigt`} />
    </Stack>
  );
}
