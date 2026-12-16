import { Box } from '@mui/material';
import { MetaChip } from '../../../components/atoms/MetaChip';
import { localDate } from '../../../utils/dates';
import { NextMealPeek } from '../../meals/components/NextMealPeek';
import { useMealPlanner } from '../../meals/hooks/useMeals';
import { mainShoppingList, openItems, ShoppingPeekList } from '../../shopping/components/ShoppingPeekList';
import { useShoppingLists } from '../../shopping/hooks/useShopping';
import { WallPanel } from './WallPanel';

export function WallMeal({ now }: { now: Date }) {
  const planner = useMealPlanner(localDate(now), localDate(now));
  return <Box className="fh-glass fh-wall-meal" component="section" aria-label="Essen"><NextMealPeek planner={planner.data} /></Box>;
}

export function WallShopping() {
  const lists = useShoppingLists();
  const list = mainShoppingList(lists.data ?? []);
  return (
    <WallPanel title="Einkauf" className="is-shopping" query={lists} meta={<MetaChip>{openItems(list).length} offen</MetaChip>}>
      <ShoppingPeekList list={list} />
    </WallPanel>
  );
}
