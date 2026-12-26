import { Link } from 'react-router-dom';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { localDate, shortDay } from '../../../utils/dates';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { PosterImage } from './PosterImage';

/** Kartenabriss: ein gesehener Titel mit den Noten. Verdeckte Noten bleiben ein Fragezeichen, ohne Note steht ein Strich. */
export function SeenStub({ title }: { title: CinemaTitle }) {
  const { members, me } = useCinemaRoom();
  const scoreOf = (memberId: string) => {
    const rating = title.ratings.find(entry => entry.memberId === memberId);
    if (!rating) return '–';
    return memberId === me.id || title.isUncovered ? rating.score : '?';
  };
  return (
    <li>
      <Link className="fh-stub" to={`/cinema/${title.id}`}>
        <PosterImage title={title.title} kind={title.kind} file={title.poster} />
        <span>
          <small>{title.seenAt && shortDay(localDate(new Date(title.seenAt)))}</small>
          <b>{title.title}</b>
          <span>{members.map(member => <span key={member.id} className="fh-stub-score"><MemberAvatar name={member.name} color={member.color} /><strong>{scoreOf(member.id)}</strong></span>)}</span>
        </span>
      </Link>
    </li>
  );
}
