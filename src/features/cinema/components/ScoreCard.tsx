import { LockRounded, StarHalfRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { scoreLabels } from '../constants/labels';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';

/** Nach dem Film: eure Noten. Bis beide stehen und aufgedeckt sind, bleibt die andere zu. */
export function ScoreCard({ title }: { title: CinemaTitle }) {
  const { members, me, partner, sideOf, open } = useCinemaRoom();
  const ratingOf = (memberId: string) => title.ratings.find(rating => rating.memberId === memberId);
  const mine = ratingOf(me.id);
  const canChange = !title.isRevealed || !partner;
  return (
    <section className="fh-glass fh-urgency-card">
      <header><h2 className="fh-panel-title"><StarHalfRounded />Wie war’s?</h2></header>
      {members.map(member => {
        const rating = ratingOf(member.id);
        const visible = member.id === me.id || title.isUncovered;
        return (
          <div key={member.id} className="fh-score-row" data-side={sideOf(member.id)}>
            <MemberAvatar name={member.name} color={member.color} />
            <div><b>{member.name}</b>{rating ? visible ? <><small>{scoreLabels[rating.score ?? 0]}</small>{rating.sentence && <q>{rating.sentence}</q>}</> : <small>Hat bewertet, noch verdeckt</small> : <small>Noch keine Note</small>}</div>
            {rating && (visible ? <strong>{rating.score}</strong> : <LockRounded aria-hidden="true" />)}
          </div>
        );
      })}
      {title.isRevealed && !title.isUncovered
        ? <Button variant="contained" onClick={() => open({ kind: 'reveal', titleId: title.id })}>Aufdecken</Button>
        : canChange && <Button variant={mine ? 'text' : 'contained'} onClick={() => open({ kind: 'rate', titleId: title.id })}>{mine ? 'Note ändern' : 'Note geben'}</Button>}
    </section>
  );
}
