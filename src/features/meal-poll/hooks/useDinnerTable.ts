import { useNow } from '../../../hooks/useNow';
import { addDays, localDate } from '../../../utils/dates';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { useMealPlanner } from '../../meals/hooks/useMeals';
import type { MealRecipe } from '../../meals/types/meal';
import { useShoppingLists } from '../../shopping/hooks/useShopping';
import { freeSlots, slotDays } from '../utils/slots';
import { useMealPoll } from './useMealPoll';

/** Alles, was am gedeckten Tisch gebraucht wird: Abstimmung, Rezepte, Familie und freie Mahlzeiten. */
export function useDinnerTable() {
  const now = useNow();
  const poll = useMealPoll(true);
  const planner = useMealPlanner(localDate(now), localDate(addDays(now, slotDays - 1)));
  const family = useFamilyMembers();
  const lists = useShoppingLists();
  const { user, isAdult } = useCurrentUser();
  const recipes = planner.data?.recipes ?? [];
  const byId = (ids: string[]) => ids.flatMap(id => recipes.find(recipe => recipe.id === id) ?? []) as MealRecipe[];
  return {
    now, user, isAdult, recipes, byId,
    poll: poll.data,
    members: (family.data ?? []).filter(member => member.isActive),
    lists: lists.data ?? [],
    slots: planner.data ? freeSlots(planner.data.entries, now) : [],
    isLoading: poll.isLoading || planner.isLoading || family.isLoading || lists.isLoading,
    isError: (poll.isError && !poll.data) || planner.isError,
    retry: () => { void poll.refetch(); void planner.refetch(); },
  };
}

export type DinnerTable = ReturnType<typeof useDinnerTable>;
