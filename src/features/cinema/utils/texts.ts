import type { CinemaTitle, TitleKind } from '../types/cinema';

/** „1 Std. 42“, unter einer Stunde „52 Min.“ */
export function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return hours === 0 ? `${minutes} Min.` : `${hours} Std.${minutes % 60 ? ` ${minutes % 60}` : ''}`;
}

/** „Jonas’“ oder „Miriams“ */
export const possessive = (name: string) => (/[sxzß]$/i.test(name) ? `${name}’` : `${name}s`);

export const seasonsText = (count: number) => (count === 1 ? '1 Staffel' : `${count} Staffeln`);

type Facts = { kind: TitleKind } & Pick<CinemaTitle, 'genres' | 'runtime' | 'seasonCount'>;

/** Kurze Zeile unter dem Titel: „Thriller · 2 Std. 4“ */
export function shortFacts({ kind, genres, runtime, seasonCount }: Facts) {
  const length = kind === 'movie' ? runtime && duration(runtime) : seasonCount > 0 && seasonsText(seasonCount);
  return [genres[0], length].filter(Boolean).join(' · ') || (kind === 'movie' ? 'Film' : 'Serie');
}

/** Ein Punkt, viele Punkte. */
export const points = (count: number) => (count === 1 ? '1 Punkt' : `${count} Punkte`);

/** „7,4“ */
export const decimal = (value: number) => value.toFixed(1).replace('.', ',');

/** Teilt den Titel am Suchwort, damit die Fundstelle leuchten kann. */
export function splitMatch(title: string, query: string): [string, string, string] {
  const start = title.toLowerCase().indexOf(query.trim().toLowerCase());
  return start < 0 || !query.trim() ? [title, '', ''] : [title.slice(0, start), title.slice(start, start + query.trim().length), title.slice(start + query.trim().length)];
}
