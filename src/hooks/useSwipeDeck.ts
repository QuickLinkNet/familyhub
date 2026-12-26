import { useState } from 'react';
import { useSwipe } from './useSwipe';

/** Ein Stapel zum Wischen. Eigene Entscheidungen gelten sofort, auch wenn der Server sie noch nicht bestätigt hat. */
export function useSwipeDeck<T extends { id: string }>(cards: T[], voted: string[], onVote: (id: string, wants: boolean) => void) {
  const [decided, setDecided] = useState<ReadonlySet<string>>(new Set());
  const stack = cards.filter(card => !decided.has(card.id) && !voted.includes(card.id));
  const top: T | undefined = stack[0];
  const swipe = useSwipe(top?.id, wants => {
    if (!top) return;
    setDecided(current => new Set(current).add(top.id));
    onVote(top.id, wants);
  });
  return { stack, top, swipe };
}

export type SwipeDeckState<T extends { id: string }> = ReturnType<typeof useSwipeDeck<T>>;
