import { PlayArrowRounded } from '@mui/icons-material';
import { Button, Skeleton } from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import { BackLink } from '../../../components/atoms/BackLink';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { ApiError } from '../../../services/apiClient';
import { CinemaScreen } from '../components/CinemaScreen';
import { CommentCard } from '../components/CommentCard';
import { EpisodeCard } from '../components/EpisodeCard';
import { ScoreCard } from '../components/ScoreCard';
import { TitleActions } from '../components/TitleActions';
import { TitleFacts } from '../components/TitleFacts';
import { UrgencyCard } from '../components/UrgencyCard';
import { kindLabels } from '../constants/labels';
import { useTitle } from '../hooks/useCinema';

/** Alles zu einem Titel: Trailer, Dringlichkeit oder Noten, Folgen, Gesprächsstoff und Angaben. */
export function TitlePage() {
  const { titleId = '' } = useParams();
  const { data: title, error, isError, refetch } = useTitle(titleId);
  if (!title) {
    if (error instanceof ApiError && error.status === 404) return <StatePanel emoji="🎞️" title="Dieser Titel ist nicht mehr da." action={<Button variant="contained" component={Link} to="/cinema">Zum Heimkino</Button>} />;
    if (isError) return <LoadErrorPanel description="Der Titel konnte nicht geladen werden." onRetry={() => void refetch()} />;
    return <Skeleton variant="rounded" height={560} aria-label="Titel wird geladen" />;
  }
  const isRunning = title.status === 'watching';
  const wishes = title.status === 'seen' || title.ratings.length > 0 ? <ScoreCard title={title} /> : <UrgencyCard title={title} />;
  const back = `/cinema${title.kind === 'series' ? '?kind=series' : ''}`;
  return (
    <>
      <header className="fh-title-head">
        <div><BackLink to={title.status === 'seen' ? `${back}${back.includes('?') ? '&' : '?'}tab=review` : back}>{title.status === 'seen' ? 'Rückblick' : 'Merkliste'}</BackLink><h1>{title.title}</h1></div>
        <div className="fh-title-actions"><TitleActions title={title} /></div>
      </header>
      <div className="fh-title-page">
        <div className="fh-title-main">
          <CinemaScreen key={title.id} title={title} plain tag={title.trailer ? <><PlayArrowRounded />Trailer{title.trailer.language !== 'de' && ' auf Englisch'}</> : kindLabels[title.kind].one} />
          <div className="fh-title-cards">
            {!isRunning && wishes}
            {title.kind === 'series' && title.status !== 'seen' && <EpisodeCard title={title} />}
            {isRunning && wishes}
            <CommentCard title={title} />
          </div>
        </div>
        <TitleFacts title={title} />
      </div>
    </>
  );
}
