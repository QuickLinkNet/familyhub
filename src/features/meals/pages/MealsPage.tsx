import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, Stack, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { useShoppingLists } from '../../shopping/hooks/useShopping';
import { MealDayStrip } from '../components/MealDayStrip';
import { MealDayView } from '../components/MealDayView';
import { MealPlanDialog } from '../components/MealPlanDialog';
import { MealTodayPanel } from '../components/MealTodayPanel';
import { MealWeekHeader } from '../components/MealWeekHeader';
import { MealWeekSummary } from '../components/MealWeekSummary';
import { MealWeekTable } from '../components/MealWeekTable';
import { RecipeDetailDrawer } from '../components/RecipeDetailDrawer';
import { RecipeDialog } from '../components/RecipeDialog';
import { RecipeShelf } from '../components/RecipeShelf';
import { ShoppingTransferDialog } from '../components/ShoppingTransferDialog';
import { useDeleteMealEntry, useDeleteRecipe, useMealPlanner } from '../hooks/useMeals';
import type { MealPlanEntry, MealRecipe, MealType } from '../types/meal';
import { addDays, localDate, weekDays, weekStart } from '../utils/mealDates';

interface PlanTarget { date: string; mealType: MealType; initialRecipeId?: string; }

export function MealsPage() {
  const [start, setStart] = useState(() => weekStart(new Date()));
  const [mobileDate, setMobileDate] = useState(() => localDate(new Date()));
  const from = localDate(start);
  const to = localDate(addDays(start, 6));
  const planner = useMealPlanner(from, to);
  const shopping = useShoppingLists();
  const session = useAuthSession();
  const removeMeal = useDeleteMealEntry();
  const removeRecipe = useDeleteRecipe();
  const [recipeOpen, setRecipeOpen] = useState(false);
  const [editing, setEditing] = useState<MealRecipe | null>(null);
  const [target, setTarget] = useState<PlanTarget | null>(null);
  const [transfer, setTransfer] = useState<MealRecipe | null>(null);
  const [detail, setDetail] = useState<MealRecipe | null>(null);
  const [deleting, setDeleting] = useState<MealRecipe | null>(null);
  const days = useMemo(() => weekDays(start), [start]);
  const canManage = session.data?.user?.role === 'ADMIN' || session.data?.user?.role === 'PARENT';
  const entries = planner.data?.entries ?? [];
  const recipes = planner.data?.recipes ?? [];
  const todayDate = days.find(day => localDate(day) === localDate(new Date())) ?? days[0];
  const selectedMobileDay = days.find(day => localDate(day) === mobileDate) ?? days[0];

  const changeWeek = (delta: number) => {
    const next = addDays(start, delta * 7);
    setStart(next);
    setMobileDate(localDate(next));
  };

  const openRecipePlan = (recipe: MealRecipe) => {
    const firstFreeDinner = days.map(localDate).find(date => date >= localDate(new Date()) && !entries.some(entry => entry.date === date && entry.mealType === 'DINNER')) ?? localDate(start);
    setTarget({ date: firstFreeDinner, mealType: 'DINNER', initialRecipeId: recipe.id });
  };

  const openPlan = (date: string, mealType: MealType) => setTarget({ date, mealType });
  const openCreate = () => setRecipeOpen(true);
  const openTransfer = (recipe: MealRecipe) => setTransfer(recipe);
  const openEdit = (recipe: MealRecipe) => { setDetail(null); setEditing(recipe); };

  if (planner.isLoading) return <MealsLoading />;
  if (planner.isError || !planner.data) return <Alert severity="error" action={<Button onClick={() => planner.refetch()}>Erneut versuchen</Button>}>Der Essensplan konnte gerade nicht geladen werden.</Alert>;

  return (
    <Stack className="fh-atelier-meals-page" spacing={{ xs: 2.5, md: 3 }}>
      <MealWeekHeader start={start} canManage={canManage} onPrevious={() => changeWeek(-1)} onNext={() => changeWeek(1)} onToday={() => { const today = new Date(); setStart(weekStart(today)); setMobileDate(localDate(today)); }} onCreate={openCreate} />
      <Box className="fh-meals-desktop-layout">
        <MealWeekTable days={days} entries={entries} recipes={recipes} canManage={canManage} onPlan={openPlan} onRemove={(entry: MealPlanEntry) => removeMeal.mutate(entry.id)} onOpenRecipe={setDetail} />
        <Stack className="fh-meals-right-column" gap={2}>
          <MealTodayPanel date={todayDate} entries={entries.filter(entry => entry.date === localDate(todayDate))} recipes={recipes} canManage={canManage} onPlan={type => openPlan(localDate(todayDate), type)} onShopping={openTransfer} onRecipe={setDetail} />
          <MealWeekSummary entries={entries} recipes={recipes} onShopping={openTransfer} />
        </Stack>
      </Box>
      <Stack className="fh-meals-mobile-layout" gap={2}>
        <MealDayStrip days={days} selected={localDate(selectedMobileDay)} entries={entries} onSelect={setMobileDate} />
        <MealDayView date={selectedMobileDay} entries={entries.filter(entry => entry.date === localDate(selectedMobileDay))} recipes={recipes} canManage={canManage} onPlan={type => openPlan(localDate(selectedMobileDay), type)} onShopping={openTransfer} onRecipe={setDetail} />
      </Stack>
      <RecipeShelf recipes={recipes} canManage={canManage} onCreate={openCreate} onPlan={openRecipePlan} onShopping={openTransfer} onView={setDetail} onEdit={openEdit} onDelete={setDeleting} />
      <UndoToast message={removeMeal.isError ? 'Das Gericht konnte nicht entfernt werden. Bitte versucht es noch einmal.' : null} onUndo={() => undefined} error />
      <UndoToast message={removeRecipe.isError ? 'Das Lieblingsgericht konnte nicht gelöscht werden.' : null} onUndo={() => undefined} error />
      <RecipeDialog open={recipeOpen} onClose={() => setRecipeOpen(false)} />
      <RecipeDialog open={editing !== null} recipe={editing ?? undefined} onClose={() => setEditing(null)} />
      <MealPlanDialog target={target} recipes={recipes} onClose={() => setTarget(null)} />
      <ShoppingTransferDialog recipe={transfer} lists={shopping.data ?? []} onClose={() => setTransfer(null)} />
      <RecipeDetailDrawer recipe={detail} canManage={canManage} onClose={() => setDetail(null)} onShopping={openTransfer} onEdit={openEdit} />
      <Dialog open={deleting !== null} onClose={() => setDeleting(null)}><DialogTitle>Lieblingsgericht löschen?</DialogTitle><DialogContent><Typography>„{deleting?.title}“ verschwindet aus dem Regal. Bereits geplante Einträge behalten ihren Namen.</Typography></DialogContent><DialogActions><Button onClick={() => setDeleting(null)}>Abbrechen</Button><Button color="error" onClick={() => deleting && removeRecipe.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}>Löschen</Button></DialogActions></Dialog>
    </Stack>
  );
}

function MealsLoading() {
  return <Stack className="fh-meals-loading" gap={2}><Skeleton variant="rounded" height={88} /><Stack direction="row" gap={2}><Skeleton variant="rounded" height={520} sx={{ flex: 1 }} /><Skeleton variant="rounded" height={520} width="26%" /></Stack><Skeleton variant="rounded" height={220} /></Stack>;
}
