import { Box, Typography } from '@mui/material';
import { CheckControl } from '../../../components/atoms/CheckControl';
import { FitList } from '../../../components/organisms/FitList';
import { errorMessage } from '../../../utils/errorMessage';
import { useToggleShoppingItem } from '../hooks/useShopping';
import type { ShoppingList } from '../types/shopping';

/** Die Liste mit den meisten offenen Artikeln, sonst die erste. */
export const mainShoppingList = (lists: ShoppingList[]) => [...lists].sort((a, b) => openItems(b).length - openItems(a).length)[0];
export const openItems = (list?: ShoppingList) => (list?.items ?? []).filter(item => !item.isChecked);

/** Offene Artikel zum direkten Abhaken, der Rest als „+3 weitere“. Ohne `limit` zählt die freie Höhe. */
export function ShoppingPeekList({ list, limit }: { list?: ShoppingList; limit?: number }) {
  const toggle = useToggleShoppingItem();
  const open = openItems(list).sort((a, b) => Number(b.isUrgent) - Number(a.isUrgent));
  if (!open.length) return <Typography className="fh-widget-empty">Gerade fehlt nichts.</Typography>;
  const rows = open.slice(0, limit).map(item => (
    <div key={item.id} className="fh-shopping-row">
      <CheckControl round checked={toggle.isPending && toggle.variables === item.id} label={`${item.name} in den Wagen legen`} onChange={() => toggle.mutate(item.id)} />
      <Typography component="span" noWrap>{item.name} {item.quantity && <small>{item.quantity}</small>}</Typography>
    </div>
  ));
  return (
    <>
      {limit ? (
        <Box className="fh-shopping-peek">
          {rows}
          {open.length > limit && <div className="fh-shopping-row is-more">+{open.length - limit} weitere</div>}
        </Box>
      ) : <FitList>{rows}</FitList>}
      {toggle.isError && <Typography role="alert" color="error.main">{errorMessage(toggle.error, 'Der Artikel konnte nicht abgehakt werden.')}</Typography>}
    </>
  );
}
