import { CalendarMonthOutlined, CheckRounded, LinkRounded, ShoppingCartOutlined } from '@mui/icons-material';
import { Alert, Button, TextField } from '@mui/material';
import { useId } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { NumberStepper } from '../../../components/molecules/NumberStepper';
import { errorMessage } from '../../../utils/errorMessage';
import { useCaughtRecipe, type KeptRecipe } from '../hooks/useCaughtRecipe';
import type { CaughtRecipe } from '../types/catch';
import { CaughtFacts } from './CaughtFacts';
import { CaughtPhoto } from './CaughtPhoto';
import { CaughtShelf } from './CaughtShelf';
import { CaughtSteps } from './CaughtSteps';

export type KeptFor = 'shelf' | 'plan' | 'shopping';

/** Die Vorschau. Gespeichert wird erst mit einem der drei Knöpfe. */
export function CaughtRecipeView({ recipe, onKept }: { recipe: CaughtRecipe; onKept: (kept: KeptRecipe, next: KeptFor) => void }) {
  const id = useId();
  const view = useCaughtRecipe(recipe);
  const count = recipe.ingredients.length;
  const buying = view.picked.size;
  const blocked = view.isSaving || !view.isReady;
  const keep = async (next: KeptFor) => {
    try { onKept(await view.keep(), next); } catch { /* Die Meldung steht über den Knöpfen. */ }
  };
  return (
    <div className="fh-catch-view">
      <CaughtPhoto recipe={recipe} title={view.title} />
      <div className="fh-catch-details">
        <CaughtFacts hasPhoto={recipe.photoToken !== null} ingredients={count} steps={recipe.instructions.length} servings={view.servings} />
        {!recipe.title && <FormField label="Wie heißt das Gericht?" htmlFor={id}><TextField id={id} fullWidth autoFocus value={view.title} onChange={event => view.setTitle(event.target.value)} slotProps={{ htmlInput: { maxLength: 100 } }} /></FormField>}
        <header>
          <h3>{count === 1 ? '1 Zutat' : `${count} Zutaten`}</h3>
          <p>schon sortiert wie im Laden</p>
          <NumberStepper label="Portionen" unit="Port." value={view.servings} min={1} max={50} onChange={view.setServings} />
        </header>
        <div className="fh-catch-shelves">
          {view.groups.map(group => <CaughtShelf key={group.shelf} group={group} picked={view.picked} factor={view.servings / recipe.servings} onToggle={view.toggle} />)}
          {recipe.instructions.length > 0 && <CaughtSteps steps={recipe.instructions} />}
        </div>
      </div>
      <footer>
        {view.error && <Alert severity="error" role="alert">{errorMessage(view.error, 'Das Rezept konnte nicht gespeichert werden.')}</Alert>}
        {recipe.sourceUrl && <p><LinkRounded />Der Link zur Seite bleibt am Rezept.</p>}
        <Button type="button" startIcon={<CalendarMonthOutlined />} disabled={blocked} onClick={() => void keep('plan')}>Einplanen</Button>
        {buying > 0 && <Button type="button" startIcon={<ShoppingCartOutlined />} disabled={blocked} aria-label={`${buying} auf den Einkauf`} onClick={() => void keep('shopping')}>{buying}<span> auf den Einkauf</span></Button>}
        <Button type="button" variant="contained" startIcon={<CheckRounded />} disabled={blocked} onClick={() => void keep('shelf')}>{view.isSaving ? 'Einen Moment …' : 'Ins Regal'}</Button>
      </footer>
    </div>
  );
}
