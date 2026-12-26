import { useCinemaRoom, type CinemaJob } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { waitingFor } from '../utils/ranking';
import { AddDialog } from './AddDialog';
import { PlanDialog } from './PlanDialog';
import { RatingDialog } from './RatingDialog';
import { RevealDialog } from './RevealDialog';
import { WishDialog } from './WishDialog';

/** Der gerade offene Dialog, egal ob er von der Merkliste oder von der Detailseite kommt. */
export function CinemaJobs({ job, onAdded }: { job: CinemaJob | null; onAdded: (title: CinemaTitle) => void }) {
  const { titles, me, partner, open, close } = useCinemaRoom();
  if (!job) return null;
  if (job.kind === 'add') return <AddDialog onDone={title => { close(); onAdded(title); }} onClose={close} />;
  const title = titles.find(entry => entry.id === job.titleId);
  if (!title) return null;
  if (job.kind === 'plan') return <PlanDialog title={title} onClose={close} />;
  if (job.kind === 'reveal') return <RevealDialog title={title} onClose={close} />;
  // Allein gibt es nichts aufzudecken.
  if (job.kind === 'rate') return <RatingDialog title={title} onDone={rated => (rated.isRevealed && partner ? open({ kind: 'reveal', titleId: rated.id }) : close())} onClose={close} />;
  const waiting = waitingFor(titles.filter(entry => entry.status === 'wish' && entry.id !== title.id), me.id);
  return <WishDialog key={title.id} title={title} remaining={waiting.length} onDone={() => (waiting[0] ? open({ kind: 'wish', titleId: waiting[0].id }) : close())} onClose={close} />;
}
