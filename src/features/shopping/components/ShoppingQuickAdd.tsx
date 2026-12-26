import { AddRounded, PriorityHighRounded } from '@mui/icons-material';
import { Alert, Button, IconButton, Paper, Stack, TextField, Tooltip } from '@mui/material';
import { useRef, useState, type FormEvent } from 'react';
import { BarcodeIcon } from '../../../components/atoms/BarcodeIcon';
import { ApiError } from '../../../services/apiClient';
import { useAddShoppingItem } from '../hooks/useShopping';
import type { ShoppingCategory } from '../types/shopping';
import type { PaletteAccent } from '../../../theme/paletteAccent';
import { CategoryMenu } from './CategoryMenu';

interface ShoppingQuickAddProps {
  listId: string;
  accent: PaletteAccent;
  onMobileOpen: () => void;
  onScan: () => void;
}

export function ShoppingQuickAdd({ listId, accent, onMobileOpen, onScan }: ShoppingQuickAddProps) {
  const add = useAddShoppingItem();
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState<ShoppingCategory>('OTHER');
  const [urgent, setUrgent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    setError(null);
    setSuccess(null);
    try {
      await add.mutateAsync({ listId, item: { name: name.trim(), quantity: quantity.trim(), category, note: '', isUrgent: urgent } });
      setName(''); setQuantity(''); setUrgent(false); inputRef.current?.focus();
      setSuccess('Artikel hinzugefügt.');
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Der Artikel konnte nicht hinzugefügt werden.'); }
  };
  return (
    <>
      <Paper className="fh-shopping-quick-add" style={accent.css} component="form" onSubmit={submit}>
        <div className="fh-shopping-mobile-add">
          <button type="button" onClick={onMobileOpen}><AddRounded />Was fehlt?</button>
          <Button variant="contained" startIcon={<BarcodeIcon />} onClick={onScan}>Scannen</Button>
        </div>
        <Stack className="fh-shopping-quick-add-desktop" direction="row" alignItems="center" gap={1}>
          <span className="fh-shopping-quick-add-icon" aria-hidden="true"><AddRounded /></span>
          <TextField inputRef={inputRef} className="fh-shopping-quick-name" aria-label="Artikel" placeholder="Was fehlt? Einfach tippen und Enter …" variant="standard" InputProps={{ disableUnderline: true }} value={name} onChange={event => setName(event.target.value)} inputProps={{ maxLength: 100 }} />
          <TextField className="fh-shopping-quick-quantity" aria-label="Menge" placeholder="Menge" variant="standard" InputProps={{ disableUnderline: true }} value={quantity} onChange={event => setQuantity(event.target.value)} inputProps={{ maxLength: 30 }} />
          <CategoryMenu value={category} onChange={setCategory} />
          <Tooltip title={urgent ? 'Dringend markiert' : 'Als dringend markieren'}><IconButton type="button" aria-label={urgent ? 'Dringlichkeit entfernen' : 'Als dringend markieren'} onClick={() => setUrgent(value => !value)} className={urgent ? 'is-urgent' : ''}><PriorityHighRounded /></IconButton></Tooltip>
          <Button type="submit" variant="contained" startIcon={<AddRounded />} disabled={add.isPending || !name.trim()}>{add.isPending ? 'Wird hinzugefügt …' : 'Hinzufügen'}</Button>
        </Stack>
        {error && <Alert severity="error">{error}</Alert>}
        <span className="fh-visually-hidden" aria-live="polite">{success}</span>
      </Paper>
    </>
  );
}
