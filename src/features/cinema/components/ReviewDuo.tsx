import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { TitleKind } from '../types/cinema';
import type { Judged } from '../utils/review';
import { decimal, possessive } from '../utils/texts';
import { PosterImage } from './PosterImage';

/** Euer Geschmack: zwei Kreise, die sich je nach Übereinstimmung überlappen. */
export function MatchCard({ match, close, count, kind }: { match: number; close: number; count: number; kind: TitleKind }) {
  const { members } = useCinemaRoom();
  return (
    <section className="fh-glass fh-review-match">
      <h2>Euer Geschmack</h2>
      <div className="fh-taste-circles" style={{ '--apart': `${(100 - match) * 0.5}px` } as CSSProperties}>
        <i data-side="one" /><i data-side="two" />
        {members.map(member => <MemberAvatar key={member.id} name={member.name} color={member.color} />)}
        <strong>{match}<small> %</small></strong>
      </div>
      <p>Bei <b>{close} von {count}</b> {kind === 'movie' ? 'Filmen' : 'Serien'} lagt ihr höchstens 2 Punkte auseinander.</p>
    </section>
  );
}

/** Durchschnittsnote, die die andere Person den eigenen Vorschlägen gibt. */
export function TipsCard({ tips, count }: { tips: { count: number; average: number | null }[]; count: number }) {
  const { members } = useCinemaRoom();
  const [own, other] = tips.map(tip => tip.average ?? 0);
  const best = own === other ? null : own > other ? 0 : 1;
  return (
    <section className="fh-glass fh-review-tips">
      <h2>Wessen Tipps zünden?</h2>
      <div>
        {members.map((member, index) => (
          <div key={member.id} data-side={index === 0 ? 'one' : 'two'}>
            <MemberAvatar name={member.name} color={member.color} />
            <strong>{tips[index].average === null ? '–' : decimal(tips[index].average!)}</strong>
            <small>gibt {members[1 - index].name} im Schnitt für {possessive(member.name)} Tipps</small>
          </div>
        ))}
      </div>
      <p>{best === null ? 'Unentschieden. Ihr habt beide ein gutes Näschen.' : <>{members[best].name} hat gerade das bessere Näschen. Davon kamen <b>{tips[best].count} von {count}</b>.</>}</p>
    </section>
  );
}

export function DisputeCard({ judged: { title, scores } }: { judged: Judged }) {
  const { members } = useCinemaRoom();
  return (
    <section className="fh-glass fh-review-dispute">
      <PosterImage title={title.title} kind={title.kind} file={title.poster} />
      <div>
        <h2>Größter Streitfall</h2>
        <h3><Link to={`/cinema/${title.id}`}>{title.title}</Link></h3>
        <div>{members.map((member, index) => <span key={member.id}><MemberAvatar name={member.name} color={member.color} /><strong>{scores[index]}</strong></span>)}</div>
        {members.map(member => { const sentence = title.ratings.find(rating => rating.memberId === member.id)?.sentence; return sentence && <p key={member.id} className="fh-quote">„{sentence}“</p>; })}
      </div>
    </section>
  );
}
