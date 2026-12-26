import { useSearchParams } from 'react-router-dom';
import { useNow } from '../../../hooks/useNow';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import type { MemoryEvent } from '../types/memory';
import { pickLookback } from '../utils/lookback';
import { useMemoryEvents } from './useMemories';
import { useMemoryAlbumShares } from './useShareLinks';

export const allYears = 'alle';
const older = 'aelter';
const shownYears = 3;
const yearOf = (event: MemoryEvent) => event.eventDate.slice(0, 4);

/** Alben nach Jahren, Jahresfilter aus der Adresse, Rückblick und Familienlinks. */
export function useMemoriesView() {
  const query = useMemoryEvents();
  const { isAdult } = useCurrentUser();
  const links = useMemoryAlbumShares(isAdult);
  const now = useNow();
  const [params, setParams] = useSearchParams();

  const albums = query.data ?? [];
  const years = [...new Set(albums.map(yearOf))].sort().reverse();
  const recent = years.slice(0, shownYears);
  const options = [
    { value: allYears, label: 'Alle' },
    ...recent.map(year => ({ value: year, label: year })),
    ...(years.length > shownYears ? [{ value: older, label: 'Älter' }] : []),
  ];
  const wanted = params.get('jahr');
  const filter = options.find(option => option.value === wanted)?.value ?? allYears;
  const visibleYears = filter === allYears ? years : filter === older ? years.slice(shownYears) : [filter];

  return {
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isAdult,
    albums,
    total: albums.reduce((sum, album) => sum + album.mediaCount, 0),
    lookback: pickLookback(albums, now),
    filter,
    yearOptions: years.length > 1 ? options : [],
    setFilter: (year: string) => setParams(year === allYears ? {} : { jahr: year }, { replace: true }),
    years: visibleYears.map(year => ({ year, albums: albums.filter(album => yearOf(album) === year) })),
    links: links.data ?? [],
  };
}

export type MemoriesView = ReturnType<typeof useMemoriesView>;
