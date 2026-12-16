import { AddRounded, ShoppingCartRounded } from '@mui/icons-material';
import { IconButton, InputBase } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import { mainShoppingList, openItems, ShoppingPeekList } from '../../../shopping/components/ShoppingPeekList';
import { useAddShoppingItem, useShoppingLists } from '../../../shopping/hooks/useShopping';

export function ShoppingWidget() {
  const lists = useShoppingLists();
  const add = useAddShoppingItem();
  const [name, setName] = useState('');
  const list = mainShoppingList(lists.data ?? []);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!list || !name.trim() || add.isPending) return;
    add.mutate({ listId: list.id, item: { name: name.trim(), quantity: '', category: 'OTHER', note: '', isUrgent: false } }, { onSuccess: () => setName('') });
  };
  return (
    <WidgetCard title="Einkauf" icon={<ShoppingCartRounded />} meta={list && `${openItems(list).length} offen`} link={{ to: '/shopping', label: list?.name ?? 'Liste' }} query={lists}>
      <ShoppingPeekList list={list} limit={7} />
      {list && <form className="fh-quick-field" onSubmit={submit}>
        <InputBase value={name} onChange={event => setName(event.target.value)} placeholder="Artikel hinzufügen …" inputProps={{ 'aria-label': `Artikel zu ${list.name} hinzufügen`, maxLength: 120 }} />
        <IconButton type="submit" aria-label="Hinzufügen" disabled={!name.trim() || add.isPending}><AddRounded /></IconButton>
      </form>}
    </WidgetCard>
  );
}
