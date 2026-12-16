import { CheckRounded, CloseRounded } from '@mui/icons-material';
import { Alert, Box, Button, Dialog, DialogActions, Drawer, IconButton, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../../../services/apiClient';
import { shoppingListColors, shoppingListIcons } from '../../../theme/shoppingOptions';
import { useCreateShoppingList } from '../hooks/useShopping';
import { paletteAccent } from '../../../theme/paletteAccent';

export function ShoppingListDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateShoppingList();
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<string>(shoppingListIcons[0]);
  const [color, setColor] = useState<string>(shoppingListColors[0]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (open) { setName(''); setIcon(shoppingListIcons[0]); setColor(shoppingListColors[0]); setError(null); } }, [open]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try { await create.mutateAsync({ name: name.trim(), icon, color }); onClose(); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Die Liste konnte nicht angelegt werden.'); }
  };
  const content = (
    <Box className="fh-shopping-list-form" component="form" onSubmit={submit}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start"><Box><Typography className="fh-shopping-form-eyebrow">Für die ganze Familie</Typography><Typography component="h2">Neue Einkaufsliste</Typography></Box><IconButton aria-label="Liste schließen" onClick={onClose}><CloseRounded /></IconButton></Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField autoFocus required label="Name der Liste" value={name} onChange={event => setName(event.target.value)} inputProps={{ maxLength: 60 }} helperText={`${name.length}/60`} />
      <Box><Typography className="fh-shopping-form-label">Symbol</Typography><ToggleButtonGroup exclusive value={icon} onChange={(_, value) => value && setIcon(value)}>{shoppingListIcons.map(value => <ToggleButton key={value} value={value} aria-label={`Symbol ${value}`}>{value}</ToggleButton>)}</ToggleButtonGroup></Box>
      <Box><Typography className="fh-shopping-form-label">Farbe · {paletteAccent(color).label}</Typography><Stack direction="row" gap={1} flexWrap="wrap">{shoppingListColors.map(value => { const accent = paletteAccent(value); return <Button type="button" key={value} className={`fh-shopping-color${value === color ? ' is-selected' : ''}`} aria-pressed={value === color} aria-label={`Farbe ${accent.label}`} onClick={() => setColor(value)} style={accent.css}>{value === color && <CheckRounded />}</Button>; })}</Stack></Box>
      <Box><Typography className="fh-shopping-form-label">Vorschau</Typography><Button type="button" className="fh-shopping-preview-tab" style={paletteAccent(color).css} startIcon={<span>{icon}</span>}>{name || 'Wocheneinkauf'} <span className="fh-shopping-tab-count">0</span></Button></Box>
      <DialogActions><Button type="button" onClick={onClose}>Abbrechen</Button><Button type="submit" variant="contained" disabled={create.isPending || name.trim().length < 2}>{create.isPending ? 'Wird angelegt …' : 'Liste anlegen'}</Button></DialogActions>
    </Box>
  );
  if (mobile) return <Drawer anchor="bottom" open={open} onClose={onClose} className="fh-shopping-list-sheet" PaperProps={{ role: 'dialog', 'aria-label': 'Neue Einkaufsliste' }}>{content}</Drawer>;
  return <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" className="fh-shopping-list-dialog" PaperProps={{ component: 'div' }}>{content}</Dialog>;
}
