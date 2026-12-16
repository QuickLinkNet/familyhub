import { AddRounded, CloseRounded } from '@mui/icons-material';
import { Alert, Box, Button, Drawer, IconButton, Stack, Switch, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { ApiError } from '../../../services/apiClient';
import { useAddShoppingItem } from '../hooks/useShopping';
import type { ShoppingItem, ShoppingItemInput } from '../types/shopping';
import type { PaletteAccent } from '../../../theme/paletteAccent';
import { CategoryMenu } from './CategoryMenu';
import { ShoppingItemEditor } from './ShoppingItemEditor';

interface ShoppingItemSheetProps {
  open: boolean;
  listId: string;
  item: ShoppingItem | null;
  accent: PaletteAccent;
  onClose: () => void;
  onDelete: (item: ShoppingItem) => void;
}

export function ShoppingItemSheet({ open, listId, item, accent, onClose, onDelete }: ShoppingItemSheetProps) {
  const title = item ? 'Artikel bearbeiten' : 'Artikel hinzufügen';
  return (
    <Drawer anchor="bottom" open={open} onClose={onClose} className="fh-shopping-item-sheet" PaperProps={{ role: 'dialog', 'aria-label': title }}>
      <Stack className="fh-shopping-sheet-content" style={accent.css}>
        <Box className="fh-shopping-sheet-grip" aria-hidden="true" />
        <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography className="fh-shopping-sheet-eyebrow">{item ? `Von ${item.addedBy.name ?? 'Familie'} · heute` : 'Sehen alle in der Familie'}</Typography><IconButton aria-label="Sheet schließen" onClick={onClose}><CloseRounded /></IconButton></Stack>
        <Typography component="h2">{title}</Typography>
        {item ? <ShoppingItemEditor item={item} onCancel={onClose} onDelete={onDelete} onSaved={onClose} /> : <ShoppingAddForm listId={listId} onClose={onClose} />}
      </Stack>
    </Drawer>
  );
}

function ShoppingAddForm({ listId, onClose }: { listId: string; onClose: () => void }) {
  const add = useAddShoppingItem();
  const [form, setForm] = useState<ShoppingItemInput>({ name: '', quantity: '', category: 'OTHER', note: '', isUrgent: false });
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { setForm({ name: '', quantity: '', category: 'OTHER', note: '', isUrgent: false }); setError(null); }, [listId]);
  const update = <K extends keyof ShoppingItemInput>(field: K, value: ShoppingItemInput[K]) => setForm(current => ({ ...current, [field]: value }));
  const submit = async () => {
    if (!form.name.trim()) return;
    try { await add.mutateAsync({ listId, item: { ...form, name: form.name.trim() } }); onClose(); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Der Artikel konnte nicht hinzugefügt werden.'); }
  };
  return (
    <Stack className="fh-shopping-sheet-form" gap={1.5}>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField autoFocus label="Was fehlt?" value={form.name} onChange={event => update('name', event.target.value)} inputProps={{ maxLength: 100 }} required />
      <TextField label="Menge" value={form.quantity} onChange={event => update('quantity', event.target.value)} inputProps={{ maxLength: 30 }} />
      <CategoryMenu value={form.category} onChange={value => update('category', value)} compact />
      <TextField label="Notiz optional" value={form.note} onChange={event => update('note', event.target.value)} inputProps={{ maxLength: 300 }} multiline minRows={2} />
      <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography>Dringend</Typography><Switch checked={form.isUrgent} onChange={event => update('isUrgent', event.target.checked)} /></Stack>
      <Button fullWidth variant="contained" startIcon={<AddRounded />} onClick={() => void submit()} disabled={add.isPending || form.name.trim().length < 1}>{add.isPending ? 'Wird hinzugefügt …' : 'Hinzufügen'}</Button>
    </Stack>
  );
}
