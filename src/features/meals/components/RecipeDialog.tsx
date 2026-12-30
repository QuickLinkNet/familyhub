import { CheckRounded } from '@mui/icons-material';
import { Button, MenuItem, Select, TextField } from '@mui/material';
import { FormField } from '../../../components/molecules/FormField';
import { NumberStepper } from '../../../components/molecules/NumberStepper';
import { PhotoField } from '../../../components/molecules/PhotoField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { recipeCategories, recipeCategoryMeta } from '../constants/meals';
import { useRecipeForm } from '../hooks/useRecipeForm';
import type { MealRecipe, RecipeCategory } from '../types/meal';
import { PlateFields } from './PlateFields';
import { RecipeIngredientFields } from './RecipeIngredientFields';
import { RecipeStepFields } from './RecipeStepFields';

/** Lieblingsgericht anlegen oder bearbeiten. */
export function RecipeDialog({ recipe, onClose }: { recipe?: MealRecipe; onClose: () => void }) {
  const { draft, change, photo, error, photoFailed, pending, valid, submit } = useRecipeForm(recipe, onClose);
  return (
    <ResponsiveDialog
      open
      width={800}
      eyebrow={recipe ? 'Lieblingsgericht bearbeiten' : 'Neues Lieblingsgericht'}
      title={recipe?.title ?? 'Was mögt ihr gern?'}
      onClose={onClose}
      onSubmit={() => { if (valid && !pending) submit(); }}
      error={error}
      actions={<>
        <Button className="is-start" onClick={onClose}>{photoFailed ? 'Ohne Foto lassen' : 'Abbrechen'}</Button>
        <Button type="submit" variant="contained" disabled={!valid || pending} startIcon={!pending && <CheckRounded />}>{pending ? 'Wird gespeichert …' : photoFailed ? 'Nochmal versuchen' : 'Speichern'}</Button>
      </>}
    >
      <div className="fh-recipe-top">
        <PhotoField photo={photo} alt="Foto zum Gericht" />
        <div className="fh-recipe-basics">
          <FormField label="Name" htmlFor="recipe-title">
            <TextField id="recipe-title" fullWidth required autoFocus={!recipe} value={draft.title} onChange={event => change({ title: event.target.value })} slotProps={{ htmlInput: { maxLength: 100 } }} />
          </FormField>
          <div className="fh-recipe-numbers">
            <FormField label="Portionen"><NumberStepper label="Portionen" unit="" value={draft.servings} min={1} max={50} onChange={servings => change({ servings })} /></FormField>
            <FormField label="Minuten" htmlFor="recipe-minutes">
              <TextField id="recipe-minutes" fullWidth value={draft.prepMinutes} onChange={event => { const minutes = event.target.value.replace(/\D/g, ''); change({ prepMinutes: Number(minutes) ? Math.min(1440, Number(minutes)) : '' }); }} slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 4 } }} />
            </FormField>
            <FormField label="Kategorie">
              <Select fullWidth value={draft.category} onChange={event => change({ category: event.target.value as RecipeCategory })} SelectDisplayProps={{ 'aria-label': `Kategorie: ${recipeCategoryMeta[draft.category].label}` }}>
                {recipeCategories.map(category => <MenuItem key={category} value={category}>{recipeCategoryMeta[category].label}</MenuItem>)}
              </Select>
            </FormField>
          </div>
          <TextField fullWidth multiline value={draft.description} placeholder="Beschreibung (optional)" onChange={event => change({ description: event.target.value })} slotProps={{ htmlInput: { 'aria-label': 'Beschreibung, optional', maxLength: 500 } }} />
        </div>
      </div>
      {!photo.url && <PlateFields icon={draft.icon} color={draft.color} onChange={change} />}
      <RecipeIngredientFields value={draft.ingredients} servings={draft.servings} onChange={ingredients => change({ ingredients })} />
      <RecipeStepFields value={draft.steps} onChange={steps => change({ steps })} />
    </ResponsiveDialog>
  );
}
