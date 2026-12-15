import { CheckRounded, DeleteOutlineRounded, EditRounded, PriorityHighRounded } from '@mui/icons-material';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { categoryMeta } from '../constants/categories';
import { useToggleShoppingItem } from '../hooks/useShopping';
import type { ShoppingItem } from '../types/shopping';
import { formatCheckedTime, itemLabel, type ListAccent } from '../utils/shoppingPresentation';

interface ShoppingItemRowProps {
  item: ShoppingItem;
  accent: ListAccent;
  variant?: 'regular' | 'compact' | 'done';
  onEdit?: () => void;
  onOpen?: () => void;
  onDelete: () => void;
  onToggled?: (item: ShoppingItem) => void;
  onToggleError?: (cause: unknown) => void;
  readOnly?: boolean;
}

export function ShoppingItemRow({ item, accent, variant = 'regular', onEdit, onOpen, onDelete, onToggled, onToggleError, readOnly = false }: ShoppingItemRowProps) {
  const toggle = useToggleShoppingItem();
  const [hovered, setHovered] = useState(false);
  const meta = categoryMeta[item.category];
  const checkedLabel = item.isChecked ? `${item.name} wieder öffnen` : `${item.name} abhaken`;
  const handleToggle = async () => {
    try {
      await toggle.mutateAsync(item.id);
      onToggled?.(item);
    } catch (cause) {
      onToggleError?.(cause);
    }
  };
  return (
    <Box className={`fh-shopping-item-row is-${variant}${item.isUrgent && !item.isChecked ? ' is-urgent' : ''}`} style={accent.css} component="article" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onClick={event => {
      if (onOpen && !(event.target as HTMLElement).closest('button')) onOpen();
    }} aria-label={itemLabel(item)}>
      <IconButton className="fh-shopping-check" aria-label={checkedLabel} onClick={() => void handleToggle()} disabled={toggle.isPending}>
        {item.isChecked ? <CheckRounded /> : <span aria-hidden="true" />}
      </IconButton>
      <Stack className="fh-shopping-item-content" minWidth={0} flex={1}>
        <Stack direction="row" alignItems="center" gap={.75} flexWrap="wrap">
          <Typography className="fh-shopping-item-name" component="span" title={item.name}>{item.name}</Typography>
          {item.quantity && <Typography className="fh-shopping-quantity" component="span" title={item.quantity}>{item.quantity}</Typography>}
          {item.isUrgent && !item.isChecked && <Typography className="fh-shopping-urgent" component="span"><PriorityHighRounded /> Dringend</Typography>}
        </Stack>
        {item.note && <Typography className="fh-shopping-item-note" component="span">▱ {item.note}</Typography>}
        <Typography className="fh-shopping-item-meta" component="span">
          {item.isChecked
            ? `✓ ${item.checkedBy?.name ?? item.addedBy.name ?? 'Familie'} · ${formatCheckedTime(item.checkedAt)}`
            : `${meta.icon} ${meta.label} · von ${item.addedBy.name ?? 'Familie'}`}
        </Typography>
      </Stack>
      {!readOnly && <Stack className={`fh-shopping-item-actions${hovered ? ' is-hovered' : ''}`} direction="row" gap={.5}>
        {!item.isChecked && onEdit && <IconButton aria-label={`${item.name} bearbeiten`} onClick={onEdit}><EditRounded /></IconButton>}
        <IconButton color="error" aria-label={`${item.name} löschen`} onClick={onDelete}><DeleteOutlineRounded /></IconButton>
      </Stack>}
    </Box>
  );
}
