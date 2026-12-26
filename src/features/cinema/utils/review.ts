import type { CinemaMember, CinemaTitle, TitleKind } from '../types/cinema';

/** Unter so vielen gemeinsam bewerteten Titeln sagt eine Auswertung noch nichts. */
export const enoughForReview = 5;
const enoughPerGenre = 3;

export interface Judged { title: CinemaTitle; scores: number[] }
export interface GenreTaste { genre: string; averages: number[] }

const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const gap = ({ scores }: Judged) => Math.abs(scores[0] - (scores[1] ?? scores[0]));
const total = ({ scores }: Judged) => scores.reduce((sum, score) => sum + score, 0);

/** Gesehene Titel, die jüngsten zuerst. */
export const seenTitles = (titles: CinemaTitle[], kind: TitleKind) => titles
  .filter(title => title.kind === kind && title.status === 'seen')
  .sort((a, b) => (b.seenAt ?? '').localeCompare(a.seenAt ?? ''));

/** Titel mit beiden Noten in der Reihenfolge der Personen. Was noch nicht aufgedeckt ist, verrät auch der Rückblick nicht. */
export function judgedTitles(titles: CinemaTitle[], members: CinemaMember[], kind: TitleKind): Judged[] {
  return seenTitles(titles, kind)
    .filter(title => title.isUncovered)
    .map(title => ({ title, scores: members.map(member => title.ratings.find(rating => rating.memberId === member.id)?.score ?? 0) }));
}

/** Rangfolge wie auf der Merkliste: Summe, dann der höhere Mindestwert. */
const byLove = (a: Judged, b: Judged) => total(b) - total(a) || Math.min(...b.scores) - Math.min(...a.scores);

function genreTastes(judged: Judged[], members: CinemaMember[]): GenreTaste[] {
  const byGenre = new Map<string, Judged[]>();
  judged.forEach(entry => entry.title.genres.forEach(genre => byGenre.set(genre, [...(byGenre.get(genre) ?? []), entry])));
  return [...byGenre]
    .filter(([, entries]) => entries.length >= enoughPerGenre)
    .map(([genre, entries]) => ({ genre, averages: members.map((_, index) => average(entries.map(entry => entry.scores[index]))) }))
    // Oben seid ihr euch einig, unten müsst ihr verhandeln.
    .sort((a, b) => Math.abs(a.averages[0] - a.averages[1]) - Math.abs(b.averages[0] - b.averages[1]))
    .slice(0, 6);
}

/** Der ganze Rückblick (Spec 24 §9). `null`, solange zu wenig bewertet ist oder nur eine Person im Heimkino sitzt. */
export function buildReview(judged: Judged[], members: CinemaMember[]) {
  if (judged.length < enoughForReview || members.length < 2) return null;
  const close = judged.filter(entry => gap(entry) <= 2).length;
  // Wie gut kommen die eigenen Vorschläge bei der anderen Person an?
  const tips = members.map((member, index) => {
    const own = judged.filter(entry => entry.title.addedBy === member.id);
    return { count: own.length, average: own.length ? average(own.map(entry => entry.scores[1 - index])) : null };
  });
  const dispute = [...judged].sort((a, b) => gap(b) - gap(a))[0];
  const favourite = (index: number) => [...judged].sort((a, b) => b.scores[index] - a.scores[index] || byLove(a, b))[0];
  return {
    close, tips,
    match: Math.round((close / judged.length) * 100),
    dispute: gap(dispute) >= 3 ? dispute : null,
    genres: genreTastes(judged, members),
    favourites: { both: [...judged].sort(byLove)[0], own: favourite(0), other: favourite(1) },
  };
}

/** Wie viel ihr in dem Jahr geschaut habt, aus dem der jüngste Titel stammt. */
export function yearTotals(seen: CinemaTitle[]) {
  const year = seen[0]?.seenAt?.slice(0, 4) ?? '';
  const latest = seen.filter(title => title.seenAt?.startsWith(year));
  return { year, count: latest.length, hours: Math.round(latest.reduce((sum, title) => sum + (title.runtime ?? 0), 0) / 60) };
}
