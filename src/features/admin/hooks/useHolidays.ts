import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { calendarEventsKey, calendarsKey } from '../../calendar/hooks/useCalendar';
import { configureHolidays, getHolidayStatus, previewHolidays, removeHolidays, syncHolidays } from '../api/holidayApi';
import type { HolidaySettingsInput } from '../types/holiday';

export const holidayStatusKey = ['holiday-status'] as const;

export const useHolidayStatus = (enabled = true) => useQuery({
  queryKey: holidayStatusKey,
  queryFn: ({ signal }) => getHolidayStatus(signal),
  enabled
});

/** Beide Kalender eines Bundeslands ansehen, gespeichert wird dabei nichts. */
export const useHolidayPreview = (subdivisionCode: string) => useQuery({
  queryKey: ['holiday-preview', subdivisionCode],
  queryFn: () => previewHolidays({ subdivisionCode, publicEnabled: true, schoolEnabled: true }),
  enabled: subdivisionCode !== '',
  staleTime: 10 * 60_000
});

function useHolidayMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: calendarsKey });
      void client.invalidateQueries({ queryKey: calendarEventsKey });
      return client.invalidateQueries({ queryKey: holidayStatusKey });
    }
  });
}

export const useConfigureHolidays = () => useHolidayMutation((input: HolidaySettingsInput) => configureHolidays(input));
export const useSyncHolidays = () => useHolidayMutation(() => syncHolidays());
export const useRemoveHolidays = () => useHolidayMutation(() => removeHolidays());

