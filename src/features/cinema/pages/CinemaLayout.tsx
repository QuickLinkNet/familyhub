import { Skeleton } from '@mui/material';
import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { AppearanceScope, useAppearance } from '../../../app/providers/AppearanceProvider';
import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { useActionFeedback } from '../../../hooks/useActionFeedback';
import { ApiError } from '../../../services/apiClient';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { CinemaJobs } from '../components/CinemaJobs';
import { DuoScope } from '../components/DuoScope';
import { DuoSetup } from '../components/DuoChoice';
import { useCinema, useQuietRefresh, useRemoveTitle } from '../hooks/useCinema';
import { CinemaContext, type CinemaJob } from '../hooks/useCinemaRoom';
import type { CinemaOverview, CinemaTitle } from '../types/cinema';

const closedDoor = (text: string) => <StatePanel emoji="🔒" title="Hier geht es nicht weiter." description={text} />;

/** Einlass: Kinder und andere Erwachsene bleiben draußen. Das prüft auch der Server bei jeder Anfrage. */
export function CinemaLayout() {
  const { user, isAdult } = useCurrentUser();
  const cinema = useCinema(isAdult);
  useQuietRefresh(cinema.data?.connected ?? false);
  if (user && !isAdult) return closedDoor('Das Heimkino ist nur für die Erwachsenen.');
  if (cinema.data) return cinema.data.members.length > 0 ? <CinemaRoomFrame overview={cinema.data} /> : <DuoSetup overview={cinema.data} />;
  if (cinema.error instanceof ApiError && cinema.error.code === 'CINEMA_PRIVATE') return closedDoor(cinema.error.message);
  if (cinema.isError) return <LoadErrorPanel description="Das Heimkino konnte nicht geladen werden." onRetry={() => void cinema.refetch()} />;
  return <div className="fh-cinema" aria-label="Heimkino wird geladen"><Skeleton variant="rounded" height={92} /><Skeleton variant="rounded" height={520} /></div>;
}

/** Hält Dialoge, Meldungen und „Licht aus“, damit sie beim Wechsel zwischen Liste und Titel bestehen bleiben. */
function CinemaRoomFrame({ overview }: { overview: CinemaOverview }) {
  const navigate = useNavigate();
  const { preference } = useAppearance();
  const [lightsOff, setLightsOff] = useState(false);
  const [job, setJob] = useState<CinemaJob | null>(null);
  const { message, isError, show, run } = useActionFeedback();
  const remove = useRemoveTitle();
  const removal = useUndoable<CinemaTitle>({ commit: title => remove.mutateAsync(title.id), failure: 'Der Titel konnte nicht entfernt werden.' });
  const [me, partner] = overview.members;
  const alreadyDark = preference === 'dark' || preference === 'night' || (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const added = (title: CinemaTitle) => {
    show(partner ? `„${title.title}“ steht auf der Liste. ${partner.name} bekommt Bescheid.` : `„${title.title}“ steht auf der Liste.`);
    navigate(`/cinema?kind=${title.kind}`);
  };
  return (
    <CinemaContext.Provider value={{
      overview, me, partner, run, lightsOff,
      members: overview.members,
      titles: overview.titles.filter(title => !removal.marked.has(title.id)),
      open: setJob,
      close: () => setJob(null),
      removeTitle: title => { removal.request(title); navigate(`/cinema?kind=${title.kind}`); },
      toggleLights: alreadyDark ? undefined : () => setLightsOff(!lightsOff),
    }}>
      <AppearanceScope scheme={lightsOff ? 'dark' : undefined}>
        <DuoScope className="fh-cinema"><Outlet /></DuoScope>
        <CinemaJobs job={job} onAdded={added} />
        <DeferredToast deferred={removal} message={removal.pending && <><strong>Von der Liste genommen</strong><small>„{removal.pending.title}“</small></>} />
        <UndoToast message={message} error={isError} />
      </AppearanceScope>
    </CinemaContext.Provider>
  );
}
