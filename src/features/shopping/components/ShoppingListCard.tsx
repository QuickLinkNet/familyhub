import { DeleteOutlineRounded, MoreHorizRounded } from '@mui/icons-material';
import { IconButton, LinearProgress, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import type { ShoppingList } from '../types/shopping';
import { paletteAccent } from '../../../theme/paletteAccent';

interface ShoppingListCardProps {
  list: ShoppingList;
  canManage: boolean;
  onDelete: () => void;
}

export function ShoppingListCard({ list, canManage, onDelete }: ShoppingListCardProps) {
  const accent = paletteAccent(list.color);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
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
          <Typography className="fh-shopping-list-card-compact"><strong>{open} fehlen noch</strong><span>{checked} von {list.items.length} im Wagen</span></Typography>
        </Stack>
        {canManage && <IconButton aria-label={`Aktionen für ${list.name}`} aria-haspopup="menu" aria-expanded={menuAnchor ? 'true' : undefined} onClick={event => setMenuAnchor(event.currentTarget)}><MoreHorizRounded /></IconButton>}
        <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
          <MenuItem sx={{ color: 'error.main' }} onClick={() => { setMenuAnchor(null); onDelete(); }}><ListItemIcon sx={{ color: 'inherit' }}><DeleteOutlineRounded fontSize="small" /></ListItemIcon><ListItemText primary="Liste löschen" /></MenuItem>
        </Menu>
      </Stack>
      <Stack className="fh-shopping-list-card-counts" direction="row" justifyContent="space-between" alignItems="baseline">
        <Stack direction="row" alignItems="baseline" gap={1}><Typography className="fh-shopping-open-count">{open}</Typography><Typography color="text.secondary">fehlen noch</Typography></Stack>
        <Typography color="text.secondary">{checked} von {list.items.length} im Wagen</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={progress} aria-label={`${checked} von ${list.items.length} erledigt`} />
    </Stack>
  );
}
