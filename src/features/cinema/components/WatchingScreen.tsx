import { CheckRounded, LockRounded, PlayArrowRounded } from '@mui/icons-material';
import { Button, IconButton } from '@mui/material';
import { Link } from 'react-router-dom';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import { useEpisodeStep } from '../hooks/useEpisodeStep';
import type { CinemaTitle } from '../types/cinema';
import { CinemaScreen } from './CinemaScreen';
import { EpisodeDots } from './EpisodeDots';
import { PosterImage } from './PosterImage';

/** Kleine Karte für eine weitere laufende Serie. */
export function RunningCard({ title }: { title: CinemaTitle }) {
  const step = useEpisodeStep(title);
  const { progress } = title;
  if (!progress) return null;
  return (
    <div className="fh-running-card">
      <span className="fh-mini-poster"><PosterImage title={title.title} kind="series" file={title.poster} size="small" /></span>
      <Link to={`/cinema/${title.id}`}>
        <b>{title.title}</b>
        <small>{progress.episode === null ? 'Alles gesehen' : `Staffel ${progress.season} · Folge ${progress.episode}`}</small>
        <EpisodeDots progress={progress} />
      </Link>
      {progress.episode !== null && <IconButton aria-label={`${title.title}: Folge ${progress.episode} gesehen`} disabled={step.isPending} onClick={step.seen}><CheckRounded /></IconButton>}
    </div>
  );
}

/** Serien: Auf der Leinwand steht, wo ihr weiterschaut. */
export function WatchingScreen({ title, others }: { title: CinemaTitle; others: CinemaTitle[] }) {
  const { open, partner } = useCinemaRoom();
  const step = useEpisodeStep(title);
  const { progress } = title;
  const episode = progress?.episode ?? null;
  return (
    <CinemaScreen
      title={title}
      tag={<><PlayArrowRounded />Hier geht es weiter</>}
      aside={others.length > 0 && <aside className="fh-running" aria-label="Läuft auch gerade">{others.slice(0, 2).map(other => <RunningCard key={other.id} title={other} />)}</aside>}
      actions={play => <>
        {episode !== null
          ? <Button className="is-light" startIcon={<CheckRounded />} disabled={step.isPending} onClick={step.seen}>Folge {episode} gesehen</Button>
          : <Button className="is-light" startIcon={<CheckRounded />} onClick={() => open({ kind: 'rate', titleId: title.id })}>Wie war’s?</Button>}
        {play && <Button className="is-clear fh-only-wide" startIcon={<PlayArrowRounded />} onClick={play}>Trailer</Button>}
        {progress?.together && partner && <span className="fh-screen-lock"><LockRounded />Nur zusammen</span>}
      </>}
    >
      {progress && <div className="fh-screen-episode">{episode === null ? <b>Alle Folgen gesehen</b> : <><b>Staffel {progress.season}, Folge {episode}</b>{progress.episodeName && <span>„{progress.episodeName}“</span>}<EpisodeDots progress={progress} /></>}</div>}
    </CinemaScreen>
  );
}
