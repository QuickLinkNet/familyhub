import type { Progress } from '../types/cinema';

/** Die Folgen der Staffel als Punkte. Bei sehr langen Staffeln als durchgehender Balken. */
export function EpisodeDots({ progress }: { progress: Progress }) {
  const { episode, seasonEpisodes } = progress;
  if (episode === null || seasonEpisodes === 0) return null;
  const label = `Folge ${episode} von ${seasonEpisodes}`;
  if (seasonEpisodes > 13) return <span className="fh-episode-dots is-long" role="img" aria-label={label}><i className="is-seen" style={{ flexGrow: episode - 1 }} /><i style={{ flexGrow: seasonEpisodes - episode + 1 }} /></span>;
  return (
    <span className="fh-episode-dots" role="img" aria-label={label}>
      {Array.from({ length: seasonEpisodes }, (_, index) => <i key={index} className={index + 1 < episode ? 'is-seen' : index + 1 === episode ? 'is-next' : undefined} />)}
    </span>
  );
}
