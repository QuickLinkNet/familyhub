import type { CinemaTitle, ProgressStep } from '../types/cinema';

/** Was nach der aktuellen Folge kommt. Am Ende der letzten Staffel heißt es: alles gesehen. */
export function nextStep(title: Pick<CinemaTitle, 'progress' | 'seasonCount'>): ProgressStep | null {
  const { progress, seasonCount } = title;
  if (!progress || progress.episode === null) return null;
  const { season, episode, together, seasonEpisodes } = progress;
  // Ohne Angaben aus der Filmdatenbank zählt einfach die nächste Folge.
  if (seasonEpisodes === 0 || episode < seasonEpisodes) return { season, episode: episode + 1, together };
  return season < seasonCount ? { season: season + 1, episode: 1, together } : { season, episode: null, together };
}

/** Laufende Serien, zuletzt geschaute zuerst. */
export const runningSeries = (titles: CinemaTitle[]) => titles
  .filter(title => title.kind === 'series' && title.status === 'watching')
  .sort((a, b) => (b.progress?.updatedAt ?? '').localeCompare(a.progress?.updatedAt ?? ''));
