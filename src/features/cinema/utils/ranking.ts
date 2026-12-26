import type { CinemaMember, CinemaTitle, TitleKind } from '../types/cinema';

const wishOf = (title: CinemaTitle, memberId: string) => title.wishes.find(wish => wish.memberId === memberId);
export const urgencyOf = (title: CinemaTitle, memberId: string) => wishOf(title, memberId)?.urgency ?? 0;
export const flameSum = (title: CinemaTitle, members: CinemaMember[]) => members.reduce((sum, member) => sum + urgencyOf(title, member.id), 0);

export const wishlist = (titles: CinemaTitle[], kind: TitleKind) => titles.filter(title => title.kind === kind && title.status === 'wish');

/** Eigene Liste: erst nach Flammen, dann in der selbst gezogenen Reihenfolge. */
export function ownRanking(titles: CinemaTitle[], memberId: string) {
  return titles
    .filter(title => wishOf(title, memberId))
    .sort((left, right) => {
      const [a, b] = [wishOf(left, memberId)!, wishOf(right, memberId)!];
      return b.urgency - a.urgency || a.sort - b.sort || left.addedAt.localeCompare(right.addedAt);
    });
}

/** Gemeinsame Liste (Spec 24 §4): Summe, dann was beide wollen, dann die besseren Plätze, dann der ältere Eintrag. */
export function commonRanking(titles: CinemaTitle[], members: CinemaMember[]) {
  const places = members.map(member => new Map(ownRanking(titles, member.id).map((title, index) => [title.id, index])));
  const least = (title: CinemaTitle) => Math.min(...members.map(member => urgencyOf(title, member.id)));
  const placeSum = (title: CinemaTitle) => places.reduce((sum, place) => sum + place.get(title.id)!, 0);
  return titles
    .filter(title => members.every(member => wishOf(title, member.id)))
    .sort((a, b) => flameSum(b, members) - flameSum(a, members) || least(b) - least(a) || placeSum(a) - placeSum(b) || a.addedAt.localeCompare(b.addedAt));
}

/** Titel, zu denen diese Person noch nichts gesagt hat, die neuesten zuerst. */
export const waitingFor = (titles: CinemaTitle[], memberId: string) =>
  titles.filter(title => !wishOf(title, memberId)).sort((a, b) => b.addedAt.localeCompare(a.addedAt));

export interface RankedEntry { id: string; urgency: number }

/** Verschiebt einen Eintrag. Über eine Stufengrenze hinweg ändert sich seine Dringlichkeit gerade so weit wie nötig. */
export function moveEntry<T extends RankedEntry>(entries: T[], from: number, to: number): T[] {
  const target = Math.max(0, Math.min(entries.length - 1, to));
  if (from === target || !entries[from]) return entries;
  const moved = [...entries];
  const [entry] = moved.splice(from, 1);
  const highest = moved[target - 1]?.urgency ?? 5;
  const lowest = moved[target]?.urgency ?? 1;
  moved.splice(target, 0, { ...entry, urgency: Math.max(lowest, Math.min(highest, entry.urgency)) });
  return moved;
}
