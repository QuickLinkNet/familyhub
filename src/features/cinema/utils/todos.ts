import type { CinemaTitle } from '../types/cinema';

export type TodoKind = 'reveal' | 'rate' | 'wish';
export interface CinemaTodo { kind: TodoKind; title: CinemaTitle }

/** Was im Heimkino auf diese Person wartet: aufdecken, Note geben, Dringlichkeit sagen. */
export function cinemaTodos(titles: CinemaTitle[], memberId: string): CinemaTodo[] {
  const newestFirst = [...titles].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  const pick = (kind: TodoKind, matches: (title: CinemaTitle) => boolean) => newestFirst.filter(matches).map(title => ({ kind, title }));
  // Ohne Note abgehakt ist in Ordnung. Erst wenn die andere Person bewertet hat, fehlt etwas.
  const isAwaited = (title: CinemaTitle) => title.ratings.length > 0 && !title.ratings.some(rating => rating.memberId === memberId);
  return [
    ...pick('reveal', title => title.isRevealed && !title.isUncovered),
    ...pick('rate', title => title.status === 'seen' && isAwaited(title)),
    ...pick('wish', title => title.status === 'wish' && !title.wishes.some(wish => wish.memberId === memberId)),
  ];
}
