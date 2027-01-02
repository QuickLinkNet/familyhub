import { useMemo, useState } from 'react';
import { useActionFeedback } from '../../../hooks/useActionFeedback';
import type { PlannerItem } from '../types/planner';
import { applyMoves } from '../utils/plannerWeek';
import { usePlannerWeather, usePlannerWeek } from './usePlanner';
import { usePlannerMoves } from './usePlannerMoves';

/** Woche, Wetter und offene Handgriffe für die Seite „Unsere Woche“. */
export function usePlannerView() {
  const [start, setStart] = useState('');
  const query = usePlannerWeek(start);
  const forecast = usePlannerWeather();
  const feedback = useActionFeedback();
  const saved = query.data;
  const everyone = useMemo(() => (saved?.people ?? []).map(person => person.id), [saved]);
  const moves = usePlannerMoves(everyone);
  const week = useMemo(() => saved && applyMoves(saved, [...moves.moves.marked.values()]), [saved, moves.moves.marked]);
  const weather = useMemo(() => new Map((forecast.data ?? []).map(day => [day.date, day])), [forecast.data]);

  /** Hängt der Magnet noch in der Frist, wird er erst gespeichert. Danach ist er ein echter Termin mit eigener Kennung. */
  const settled = async (item: PlannerItem) => {
    if (!moves.isOpen(item.id)) return item;
    await moves.settle();
    const fresh = (await query.refetch()).data;
    return fresh?.magnets.find(entry => entry.title === item.title && entry.date === item.date) ?? null;
  };

  return { query, week, weather, setStart, moves, settled, feedback };
}
