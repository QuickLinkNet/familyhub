import { Button } from '@mui/material';
import { useState } from 'react';
import { StatePanel } from '../../../components/molecules/StatePanel';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { kindLabels } from '../constants/labels';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { TitleKind } from '../types/cinema';
import { buildReview, enoughForReview, judgedTitles, seenTitles, yearTotals } from '../utils/review';
import { DuoScope } from './DuoScope';
import { FavouritesCard, GenreCard } from './ReviewTastes';
import { DisputeCard, MatchCard, TipsCard } from './ReviewDuo';
import { SeenStub } from './SeenStub';

const latestCount = 5;

/** Rückblick: Wer mag was, wessen Tipps zünden und was ihr zuletzt gesehen habt. */
export function ReviewBoard({ kind }: { kind: TitleKind }) {
  const { titles, members } = useCinemaRoom();
  const [all, setAll] = useState(false);
  const seen = seenTitles(titles, kind);
  const judged = judgedTitles(titles, members, kind);
  const { many } = kindLabels[kind];
  if (seen.length === 0) return <StatePanel emoji="🎟️" title="Hier entsteht euer Rückblick." description={`Bewertet nach dem Abspann. Ab ${enoughForReview} ${many === 'Filme' ? 'Filmen' : many} zeigt sich, wer was mag und wessen Tipps zünden.`} />;
  const review = buildReview(judged, members);
  const totals = yearTotals(seen);
  return (
    <div className="fh-review">
      {review ? <>
        <MatchCard match={review.match} close={review.close} count={judged.length} kind={kind} />
        <TipsCard tips={review.tips} count={judged.length} />
        {review.dispute ? <DisputeCard judged={review.dispute} /> : <section className="fh-glass fh-review-peace"><h2>Größter Streitfall</h2><p>Keiner! Ihr wart euch bisher immer ziemlich einig.</p></section>}
        {review.genres.length > 1 && <GenreCard genres={review.genres} />}
        <FavouritesCard favourites={review.favourites} />
      </> : members.length > 1 && judged.length < enoughForReview && <p className="fh-glass fh-review-soon">Noch {enoughForReview - judged.length} bis zur großen Auswertung: euer Geschmack, die besten Tipps und der größte Streitfall.</p>}
      <section className="fh-stubs">
        <header>
          <h2>Zuletzt gesehen</h2>
          <small><b>{totals.count} {totals.count === 1 ? kindLabels[kind].one : many}</b> im Jahr {totals.year}{kind === 'movie' && totals.hours > 0 && <>, <b>{totals.hours} Stunden</b> auf der Couch</>}</small>
          {seen.length > latestCount && <Button size="small" onClick={() => setAll(true)}>Alle ansehen</Button>}
        </header>
        <ol>{seen.slice(0, latestCount).map(title => <SeenStub key={title.id} title={title} />)}</ol>
      </section>
      {all && <ResponsiveDialog open eyebrow="Rückblick" title={`Alle ${seen.length} gesehenen ${many}`} width={860} onClose={() => setAll(false)}><DuoScope className="fh-stubs"><ol>{seen.map(title => <SeenStub key={title.id} title={title} />)}</ol></DuoScope></ResponsiveDialog>}
    </div>
  );
}
