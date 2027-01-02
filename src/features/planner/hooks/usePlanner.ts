import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { calendarEventsKey } from '../../calendar/hooks/useCalendar';
import { remindersKey } from '../../reminders/hooks/useReminders';
import { tasksKey } from '../../tasks/hooks/useTasks';
import { addOwnMagnet, changeMagnet, getPlannerWeather, getPlannerWeek, moveMagnet, pinMagnet, removeMagnet, removeOwnMagnet, setPlace } from '../api/plannerApi';
import type { ChangeMagnetInput, MagnetFace, PinMagnetInput, PlannerCell } from '../types/planner';

const plannerKey = ['planner'] as const;

/** Die Woche zu einem Tag, leer heißt diese. Lädt bei jedem Öffnen neu, denn Termine ändern sich auch im Kalender. */
export const usePlannerWeek = (start: string, wall = false) => useQuery({
  queryKey: [...plannerKey, wall ? 'wall' : 'home', start],
  queryFn: ({ signal }) => getPlannerWeek(start, wall, signal),
  staleTime: 0,
  refetchInterval: 60_000,
  placeholderData: keepPreviousData,
});

export const usePlannerWeather = () => useQuery({
  queryKey: ['planner-weather'],
  queryFn: ({ signal }) => getPlannerWeather(signal),
  staleTime: 30 * 60_000,
  refetchInterval: 30 * 60_000,
});

/** Nach jeder Änderung stimmt auch der Rest: Kalender, Aufgaben und Erinnerungen. */
const plannerMutation = <T,>(mutationFn: (input: T) => Promise<unknown>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    // Nacheinander, damit Anheften und gleich wieder Abnehmen in der richtigen Reihenfolge ankommen.
    scope: { id: 'planner' },
    onSuccess: () => {
      for (const queryKey of [calendarEventsKey, tasksKey, remindersKey]) void client.invalidateQueries({ queryKey });
      return client.invalidateQueries({ queryKey: plannerKey });
    },
  });
};
export const usePinMagnet = () => plannerMutation((input: PinMagnetInput) => pinMagnet(input));
export const useChangeMagnet = () => plannerMutation(({ ref, input }: { ref: string; input: ChangeMagnetInput }) => changeMagnet(ref, input));
export const useMoveMagnet = () => plannerMutation(({ ref, from, cell }: { ref: string; from: string; cell: PlannerCell }) => moveMagnet(ref, from, cell));
export const useRemoveMagnet = () => plannerMutation(({ ref, date, always }: { ref: string; date: string; always: boolean }) => removeMagnet(ref, date, always));
export const useSetPlace = () => plannerMutation(setPlace);
export const useAddOwnMagnet = () => plannerMutation((face: MagnetFace) => addOwnMagnet(face));
export const useRemoveOwnMagnet = () => plannerMutation(removeOwnMagnet);
