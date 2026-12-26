import { DeleteOutlineRounded, PriorityHighRounded } from '@mui/icons-material';
import { Alert, Box, Button, IconButton, Stack, TextField } from '@mui/material';
import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ApiError } from '../../../services/apiClient';
import { ItemProduct } from '../../scanner/components/ItemProduct';
import { CategoryMenu } from './CategoryMenu';
import { useUpdateShoppingItem } from '../hooks/useShopping';
import type { ShoppingCategory, ShoppingItem, ShoppingItemInput } from '../types/shopping';

interface ShoppingItemEditorProps {
  item: ShoppingItem;
  onCancel: () => void;
  onDelete: (item: ShoppingItem) => void;
  onSaved?: () => void;
}

export function ShoppingItemEditor({ item, onCancel, onDelete, onSaved }: ShoppingItemEditorProps) {
  const update = useUpdateShoppingItem();
  const [form, setForm] = useState<ShoppingItemInput>(() => fromItem(item));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { setForm(fromItem(item)); setError(null); }, [item]);

  const setField = <K extends keyof ShoppingItemInput>(field: K, value: ShoppingItemInput[K]) => setForm(current => ({ ...current, [field]: value }));
  const save = async (event?: FormEvent) => {
    event?.preventDefault();
    setError(null);
    try { await update.mutateAsync({ id: item.id, item: form }); onSaved?.(); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Der Artikel konnte nicht gespeichert werden.'); }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === 'Escape') onCancel();
    if (event.key === 'Enter' && !event.shiftKey && event.target instanceof HTMLInputElement) { event.preventDefault(); void save(); }
  };

  return (
    <Box className="fh-shopping-item-editor" component="form" onSubmit={save} onKeyDown={onKeyDown}>
      {error && <Alert severity="error">{error}</Alert>}
      <Box className="fh-shopping-editor-main">
        <TextField autoFocus label="Artikel" value={form.name} onChange={event => setField('name', event.target.value)} inputProps={{ maxLength: 100 }} required />
        <TextField label="Menge" value={form.quantity} onChange={event => setField('quantity', event.target.value)} inputProps={{ maxLength: 30 }} />
        <Box className="fh-shopping-editor-desktop-category"><CategoryMenu value={form.category} onChange={value => setField('category', value)} /></Box>
        <IconButton className={`fh-shopping-editor-urgent${form.isUrgent ? ' is-urgent' : ''}`} aria-label="Dringend" aria-pressed={form.isUrgent} onClick={() => setField('isUrgent', !form.isUrgent)}><PriorityHighRounded /></IconButton>
      </Box>
      <Box className="fh-shopping-editor-mobile-category"><CategoryMenu value={form.category} onChange={value => setField('category', value)} compact /></Box>
      <TextField className="fh-shopping-editor-note" label="Notiz" value={form.note} onChange={event => setField('note', event.target.value)} inputProps={{ maxLength: 300 }} multiline />
      <ItemProduct item={item} />
      <Stack className="fh-shopping-editor-actions" direction="row" justifyContent="space-between" gap={1}>
        <Button type="button" color="error" startIcon={<DeleteOutlineRounded />} onClick={() => onDelete(item)}>Löschen</Button>
        <Stack direction="row" gap={1}><Button type="button" onClick={onCancel}>Abbrechen</Button><Button type="submit" variant="contained" disabled={update.isPending || form.name.trim().length < 1}>{update.isPending ? 'Speichern …' : 'Speichern'}</Button></Stack>
      </Stack>
      <small className="fh-shopping-editor-hint">Enter speichert · Esc bricht ab</small>
    </Box>
  );
}

function fromItem(item: ShoppingItem): ShoppingItemInput {
  return { name: item.name, quantity: item.quantity ?? '', category: item.category, note: item.note ?? '', isUrgent: item.isUrgent };
}

export function emptyShoppingItem(category: ShoppingCategory = 'OTHER'): ShoppingItemInput {
  return { name: '', quantity: '', category, note: '', isUrgent: false };
}
