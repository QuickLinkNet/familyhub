import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { getPreview, searchTitles } from '../api/cinemaApi';
import type { Suggestion } from '../types/cinema';
import { cinemaKey } from './useCinema';

/** Wartet beim Tippen kurz ab, damit nicht jeder Buchstabe eine Anfrage auslöst. */
function useSettled(value: string, delayMs = 280) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs, value]);
  return settled;
}

export function useTitleSearch(text: string, enabled: boolean) {
  const query = useSettled(text.trim());
  const active = enabled && query.length >= 2;
  const search = useQuery({
    queryKey: [...cinemaKey, 'search', query],
    queryFn: ({ signal }) => searchTitles(query, signal),
    placeholderData: keepPreviousData,
    enabled: active,
  });
  return { ...search, results: active ? search.data ?? [] : [], active, isSettled: active && query === text.trim() && !search.isFetching };
}

export const usePreview = (picked: Suggestion | null) => useQuery({
  queryKey: [...cinemaKey, 'preview', picked?.kind, picked?.sourceId],
  queryFn: ({ signal }) => getPreview(picked!.kind, picked!.sourceId, signal),
  staleTime: 10 * 60_000,
  enabled: picked !== null,
});
