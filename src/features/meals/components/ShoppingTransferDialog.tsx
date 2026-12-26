import { ShoppingCartOutlined } from '@mui/icons-material';
import { Button, MenuItem, Select, Typography } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { NumberStepper } from '../../../components/molecules/NumberStepper';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import type { ShoppingList } from '../../shopping/types/shopping';
import { useAddRecipeToShopping } from '../hooks/useMeals';
import type { MealRecipe } from '../types/meal';

interface ShoppingTransferDialogProps {
  recipe: MealRecipe;
  /** In der Rezeptansicht gewählte Portionen. */
  servings: number;
  /** Nur diese Zutaten, sonst alle. */
  ingredientIds?: string[];
  lists: ShoppingList[];
  onClose: () => void;
}

/** Zutaten passend zur Portionszahl auf eine Einkaufsliste setzen. */
export function ShoppingTransferDialog({ recipe, servings: chosen, ingredientIds, lists, onClose }: ShoppingTransferDialogProps) {
  const transfer = useAddRecipeToShopping();
  const [listId, setListId] = useState(lists[0]?.id ?? '');
  const [servings, setServings] = useState(chosen);
  const count = ingredientIds?.length ?? recipe.ingredients.length;
  const result = transfer.data;
  return (
    <ResponsiveDialog
      open
      width={480}
      eyebrow={recipe.title}
      title={result ? 'Steht auf der Liste' : 'Zutaten zum Einkauf'}
      onClose={onClose}
      onSubmit={() => (result ? onClose() : transfer.mutate({ recipeId: recipe.id, listId, servings, ingredientIds }))}
      error={transfer.isError ? errorMessage(transfer.error, 'Die Zutaten konnten nicht übertragen werden.') : null}
      actions={result
        ? <Button type="submit" variant="contained">Fertig</Button>
        : <>
          <Button className="is-start" onClick={onClose}>Abbrechen</Button>
          <Button type="submit" variant="contained" startIcon={<ShoppingCartOutlined />} disabled={transfer.isPending || !listId}>Übernehmen</Button>
        </>}
    >
      {result
        ? <Typography role="status">{result.addedCount} {result.addedCount === 1 ? 'Zutat' : 'Zutaten'} für {result.servings} {result.servings === 1 ? 'Portion' : 'Portionen'} hinzugefügt.</Typography>
        : lists.length === 0
          ? <Typography>Lege zuerst im Bereich Einkauf eine Liste an.</Typography>
          : <>
            <Typography color="text.secondary" fontWeight={600}>{count === 1 ? 'Die Zutat wird' : `${ingredientIds ? '' : 'Alle '}${count} Zutaten werden`} passend zur Portionszahl umgerechnet.</Typography>
            <FormField label="Portionen"><NumberStepper label="Portionen" unit="Port." value={servings} min={1} max={50} onChange={setServings} /></FormField>
            <FormField label="Einkaufsliste">
              <Select fullWidth value={listId} onChange={event => setListId(event.target.value)} SelectDisplayProps={{ 'aria-label': `Einkaufsliste: ${lists.find(list => list.id === listId)?.name ?? ''}` }}>
                {lists.map(list => <MenuItem key={list.id} value={list.id}>{list.icon} {list.name}</MenuItem>)}
              </Select>
            </FormField>
          </>}
    </ResponsiveDialog>
  );
}
