import { Button } from '@mui/material';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCreateParam } from '../../../hooks/useCreateParam';
import { CinemaHead, type CinemaTab } from '../components/CinemaHead';
import { ReviewBoard } from '../components/ReviewBoard';
import { SourceDialog } from '../components/SourceDialog';
import { TodoStrip } from '../components/TodoStrip';
import { WishStage } from '../components/WishStage';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { TitleKind } from '../types/cinema';
import { wishlist } from '../utils/ranking';

/** Merkliste und Rückblick. Ansicht und Art stehen in der Adresse, damit „Zurück“ dort landet, wo ihr wart. */
export function CinemaPage() {
  const { overview, titles, open } = useCinemaRoom();
  const [params, setParams] = useSearchParams();
  const [setup, setSetup] = useState(false);
  const kind: TitleKind = params.get('kind') === 'series' ? 'series' : 'movie';
  const tab: CinemaTab = params.get('tab') === 'review' ? 'review' : 'list';
  const show = (next: { kind?: TitleKind; tab?: CinemaTab }) => {
    const view = { kind, tab, ...next };
    setParams({ ...(view.kind === 'series' && { kind: 'series' }), ...(view.tab === 'review' && { tab: 'review' }) }, { replace: true });
  };
  useCreateParam(true, () => open({ kind: 'add' }));
  return (
    <>
      <CinemaHead tab={tab} onTab={next => show({ tab: next })} kind={kind} onKind={next => show({ kind: next })} />
      {!overview.connected && (
        <div className="fh-glass fh-cinema-setup">
          <span aria-hidden="true">🎬</span>
          <p><b>Plakate, Trailer und Handlung fehlen noch.</b>{overview.canSetUp ? 'Einmal die Filmdatenbank verbinden, dann kommt alles von allein. Kostenlos und in fünf Minuten erledigt.' : 'Dafür muss einmal die Filmdatenbank verbunden werden, das geht nur mit einem Admin-Zugang.'}</p>
          {overview.canSetUp && <Button variant="contained" onClick={() => setSetup(true)}>Verbinden</Button>}
        </div>
      )}
      <TodoStrip wishes={wishlist(titles, kind)} />
      {tab === 'list' ? <WishStage kind={kind} /> : <ReviewBoard kind={kind} />}
      {setup && <SourceDialog onClose={() => setSetup(false)} />}
    </>
  );
}
