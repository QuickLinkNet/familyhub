import { Button, MenuItem, Select, TextField } from '@mui/material';
import { useState } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { FormField } from '../../../components/molecules/FormField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { mealMeta, mealTypes } from '../constants/meals';
import { usePlanMeal } from '../hooks/useMeals';
import type { MealRecipe, MealType } from '../types/meal';
import { MealTypeIcon } from './MealTypeIcon';

export interface PlanTarget { date: string; mealType: MealType; initialRecipeId?: string; }

/** Ein Lieblingsgericht oder ein eigenes Gericht auf einen Tag legen. */
export function MealPlanDialog({ target, recipes, onClose }: { target: PlanTarget; recipes: MealRecipe[]; onClose: () => void }) {
  const plan = usePlanMeal();
  const [date, setDate] = useState(target.date);
  const [mealType, setMealType] = useState(target.mealType);
  const [recipeId, setRecipeId] = useState(target.initialRecipeId ?? '');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const recipe = recipes.find(item => item.id === recipeId);
  const ready = date !== '' && (recipeId !== '' || title.trim().length >= 2);
  return (
    <ResponsiveDialog
      open
      width={540}
      eyebrow="Essensplan"
      title="Mahlzeit planen"
      onClose={onClose}
      onSubmit={() => { if (ready && !plan.isPending) plan.mutate({ date, mealType, recipeId: recipeId || null, title, note }, { onSuccess: onClose }); }}
      error={plan.isError ? errorMessage(plan.error, 'Die Mahlzeit konnte nicht geplant werden.') : null}
      actions={<>
        <Button className="is-start" onClick={onClose}>Abbrechen</Button>
        <Button type="submit" variant="contained" disabled={!ready || plan.isPending}>Einplanen</Button>
      </>}
    >
      <FormField label="Mahlzeit"><ChoiceChips label="Mahlzeit" value={mealType} onChange={setMealType} options={mealTypes.map(type => ({ value: type, label: mealMeta[type].label, icon: <MealTypeIcon type={type} /> }))} /></FormField>
      <FormField label="Tag" htmlFor="meal-date"><TextField id="meal-date" type="date" fullWidth value={date} onChange={event => setDate(event.target.value)} /></FormField>
      <FormField label="Lieblingsgericht">
        <Select fullWidth displayEmpty value={recipeId} onChange={event => setRecipeId(event.target.value)} SelectDisplayProps={{ 'aria-label': `Lieblingsgericht: ${recipe?.title ?? 'Eigenes Gericht'}` }}>
          <MenuItem value="">Eigenes Gericht eingeben</MenuItem>
          {recipes.map(item => <MenuItem key={item.id} value={item.id}>{item.icon} {item.title}</MenuItem>)}
        </Select>
      </FormField>
      {!recipeId && <FormField label="Was gibt es?" htmlFor="meal-title"><TextField id="meal-title" fullWidth autoFocus value={title} onChange={event => setTitle(event.target.value)} slotProps={{ htmlInput: { maxLength: 100 } }} /></FormField>}
      <FormField label="Hinweis" optional htmlFor="meal-note"><TextField id="meal-note" fullWidth value={note} placeholder="z. B. Oma isst mit" onChange={event => setNote(event.target.value)} slotProps={{ htmlInput: { maxLength: 300 } }} /></FormField>
    </ResponsiveDialog>
  );
}
