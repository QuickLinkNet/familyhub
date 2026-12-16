import { useSearchParams } from 'react-router-dom';
import { localDate } from '../../../utils/dates';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import type { HouseholdCategory, HouseholdChore } from '../types/household';
import { buildRooms, weekEnd } from '../utils/rooms';
import { useHouseholdBoard } from './useHousehold';
import type { HouseholdActions } from './useHouseholdActions';

/** Alles, was die Haushaltsseite zeigt: Filter aus der Adresse und daraus abgeleitete Listen. */
export function useHouseholdView({ completing, deleting }: HouseholdActions) {
  const board = useHouseholdBoard();
  const family = useFamilyMembers();
  const { user, isAdult } = useCurrentUser();
  const [params, setParams] = useSearchParams();
  const today = localDate();
  const person = params.get('person') ?? '';
  const room = params.get('bereich') as HouseholdCategory | null;

  const setParam = (name: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value); else next.delete(name);
    setParams(next, { replace: true });
  };

  const isDone = (chore: HouseholdChore) => completing.marked.has(chore.id);
  const chores = (board.data?.chores ?? [])
    .filter(chore => chore.isActive && !deleting.marked.has(chore.id))
    .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
  const open = chores.filter(chore => !isDone(chore));
  const dueFor = (id: string) => open.filter(chore => chore.nextDueDate <= today && (!id || chore.assignedMember.id === id)).length;
  const ofPerson = (chore: HouseholdChore) => !person || chore.assignedMember.id === person;
  const shown = (chore: HouseholdChore) => ofPerson(chore) && (!room || chore.category === room);
  const visibleOpen = open.filter(shown);

  return {
    isLoading: board.isLoading || family.isLoading,
    isError: board.isError,
    refetch: board.refetch,
    today,
    user,
    isAdult,
    members: (family.data ?? []).filter(member => member.isActive),
    chores,
    completions: board.data?.completions ?? [],
    isDone,
    canComplete: (chore: HouseholdChore) => isAdult || chore.assignedMember.id === user?.id,
    person,
    room,
    setPerson: (value: string) => setParam('person', value),
    toggleRoom: (value: HouseholdCategory) => setParam('bereich', value === room ? null : value),
    clearFilters: () => setParams({}, { replace: true }),
    dueFor,
    rooms: buildRooms(open.filter(ofPerson), today),
    due: chores.filter(chore => shown(chore) && chore.nextDueDate <= today),
    soon: visibleOpen.filter(chore => chore.nextDueDate > today && chore.nextDueDate <= weekEnd(today)),
    later: visibleOpen.filter(chore => chore.nextDueDate > weekEnd(today)),
  };
}

export type HouseholdView = ReturnType<typeof useHouseholdView>;
