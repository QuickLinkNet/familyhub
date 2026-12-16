import { CleaningServicesRounded, ExpandMoreRounded, LockRounded, ShoppingBagRounded } from '@mui/icons-material';
import { Button, Collapse, IconButton, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import type { ShoppingItem } from '../types/shopping';
import type { PaletteAccent } from '../../../theme/paletteAccent';
import { ShoppingItemRow } from './ShoppingItemRow';

interface ShoppingCartPanelProps {
  items: ShoppingItem[];
  accent: PaletteAccent;
  canManage: boolean;
  onClear: () => void;
  onDelete: (item: ShoppingItem) => void;
  onToggled: (item: ShoppingItem) => void;
  onToggleError: (cause: unknown) => void;
}

export function ShoppingCartPanel({ items, accent, canManage, onClear, onDelete, onToggled, onToggleError }: ShoppingCartPanelProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const [expanded, setExpanded] = useState(!mobile);
  const title = `Im Wagen · ${items.length}`;
  const content = (
    <Stack className="fh-shopping-cart-items" role="list" gap={.75}>
      {items.length ? items.map(item => <ShoppingItemRow key={item.id} item={item} accent={accent} variant="done" onDelete={() => onDelete(item)} onToggled={onToggled} onToggleError={onToggleError} />) : <Typography className="fh-shopping-cart-empty">Noch nichts im Wagen.</Typography>}
    </Stack>
  );
  const footer = canManage
    ? <Button className="fh-shopping-cart-clear" size="small" startIcon={<CleaningServicesRounded />} onClick={onClear} disabled={!items.length}>Erledigte entfernen</Button>
    : <Typography className="fh-shopping-lock-hint"><LockRounded /> Ausräumen kann ein Elternteil.</Typography>;
  const body = <Stack gap={1.25}>{content}<Stack className="fh-shopping-cart-footer" alignItems="flex-start">{footer}</Stack></Stack>;
  return (
    <Stack className={`fh-shopping-cart-panel${mobile ? ' is-mobile' : ''}`} component="section" aria-labelledby="shopping-cart-title" gap={1.25}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        {mobile ? <Button className="fh-shopping-cart-toggle" onClick={() => setExpanded(value => !value)} aria-expanded={expanded} aria-controls="shopping-cart-content" endIcon={<ExpandMoreRounded className={expanded ? 'is-open' : ''} />}><ShoppingBagRounded className="fh-shopping-panel-icon" /> <span id="shopping-cart-title">{title}</span></Button> : <Stack direction="row" alignItems="center" gap={1}><ShoppingBagRounded className="fh-shopping-panel-icon" /><Typography id="shopping-cart-title" component="h2">Im Wagen</Typography><Typography>{items.length}</Typography></Stack>}
      </Stack>
      {mobile ? <Collapse in={expanded} id="shopping-cart-content">{body}</Collapse> : body}
      {mobile && <IconButton className="fh-shopping-cart-expand" aria-label={expanded ? 'Wagen einklappen' : 'Wagen ausklappen'} onClick={() => setExpanded(value => !value)}><ExpandMoreRounded className={expanded ? 'is-open' : ''} /></IconButton>}
    </Stack>
  );
}
