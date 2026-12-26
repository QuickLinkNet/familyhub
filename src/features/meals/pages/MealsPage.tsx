import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';
import { useMemo, useState } from 'react';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { ConfirmDialog } from '../../../components/organisms/ConfirmDialog';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { PollInvite } from '../../meal-poll/components/PollInvite';
import { RecipeMagnet } from '../../recipe-magnet/components/RecipeMagnet';
import { useSharedRecipeLink } from '../../recipe-magnet/hooks/useSharedRecipeLink';
import { useShoppingLists } from '../../shopping/hooks/useShopping';
import { MealDayStrip } from '../components/MealDayStrip';
import { MealDayView } from '../components/MealDayView';
import { MealPlanDialog, type PlanTarget } from '../components/MealPlanDialog';
import { MealTodayPanel } from '../components/MealTodayPanel';
import { MealWeekHeader } from '../components/MealWeekHeader';
import { MealWeekSummary } from '../components/MealWeekSummary';
import { MealWeekTable } from '../components/MealWeekTable';
import { RecipeDetailDrawer } from '../components/RecipeDetailDrawer';
import { RecipeDialog } from '../components/RecipeDialog';
import { RecipeShelf } from '../components/RecipeShelf';
import { ShoppingTransferDialog } from '../components/ShoppingTransferDialog';
import { useDeleteMealEntry, useDeleteRecipe, useMealPlanner } from '../hooks/useMeals';
import { useRecipeParam } from '../hooks/useRecipeParam';
import type { MealPlanEntry, MealRecipe, MealType } from '../types/meal';
import { addDays, localDate, weekDays, weekStart } from '../utils/mealDates';

export function MealsPage() {
  const [start, setStart] = useState(() => weekStart(new Date()));
  const [mobileDate, setMobileDate] = useState(() => localDate(new Date()));
  const from = localDate(start);
  const to = localDate(addDays(start, 6));
  const planner = useMealPlanner(from, to);
  const shopping = useShoppingLists();
  const { isAdult: canManage } = useCurrentUser();
  const shared = useSharedRecipeLink(canManage);
  const removeMeal = useDeleteMealEntry();
  const removeRecipe = useDeleteRecipe();
  /** 'new' legt an, sonst wird das Gericht bearbeitet. */
  const [editing, setEditing] = useState<MealRecipe | 'new' | null>(null);
  const [target, setTarget] = useState<PlanTarget | null>(null);
  const [transfer, setTransfer] = useState<{ recipe: MealRecipe; servings: number; ingredientIds?: string[] } | null>(null);
  const [detail, setDetail] = useState<MealRecipe | null>(null);
  const [deleting, setDeleting] = useState<MealRecipe | null>(null);
  const days = useMemo(() => weekDays(start), [start]);
  const entries = planner.data?.entries ?? [];
  const recipes = planner.data?.recipes ?? [];
  useRecipeParam(planner.data?.recipes, setDetail);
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
  const openCreate = () => setEditing('new');
  const openTransfer = (recipe: MealRecipe, servings = recipe.servings) => setTransfer({ recipe, servings });
  const openEdit = (recipe: MealRecipe) => { setDetail(null); setEditing(recipe); };

  if (planner.isLoading) return <MealsLoading />;
  if (planner.isError || !planner.data) return <Alert severity="error" action={<Button onClick={() => planner.refetch()}>Erneut versuchen</Button>}>Der Essensplan konnte gerade nicht geladen werden.</Alert>;

  return (
    <Stack className="fh-atelier-meals-page" spacing={{ xs: 2.5, md: 3 }}>
      <MealWeekHeader start={start} canManage={canManage} onPrevious={() => changeWeek(-1)} onNext={() => changeWeek(1)} onToday={() => { const today = new Date(); setStart(weekStart(today)); setMobileDate(localDate(today)); }} onCatch={shared.open} />
      <PollInvite />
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
      <RecipeMagnet shared={shared} recipes={recipes} onView={setDetail} onPlan={openRecipePlan} onShopping={setTransfer} />
      {detail && <RecipeDetailDrawer recipe={detail} canManage={canManage} onClose={() => setDetail(null)} onShopping={openTransfer} onPlan={openRecipePlan} onEdit={openEdit} />}
      {editing && <RecipeDialog recipe={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {target && <MealPlanDialog target={target} recipes={recipes} onClose={() => setTarget(null)} />}
      {transfer && <ShoppingTransferDialog {...transfer} lists={shopping.data ?? []} onClose={() => setTransfer(null)} />}
      {deleting && <ConfirmDialog eyebrow="Lieblingsgericht löschen" title={`„${deleting.title}“ löschen?`} text="Das Gericht verschwindet aus dem Regal, sein Foto auch. Schon geplante Mahlzeiten behalten ihren Namen." confirmLabel="Löschen" pending={removeRecipe.isPending} onClose={() => setDeleting(null)} onConfirm={() => removeRecipe.mutate(deleting.id, { onSettled: () => setDeleting(null) })} />}
    </Stack>
  );
}

function MealsLoading() {
  return <Stack className="fh-meals-loading" gap={2}><Skeleton variant="rounded" height={88} /><Stack direction="row" gap={2}><Skeleton variant="rounded" height={520} sx={{ flex: 1 }} /><Skeleton variant="rounded" height={520} width="26%" /></Stack><Skeleton variant="rounded" height={220} /></Stack>;
}
