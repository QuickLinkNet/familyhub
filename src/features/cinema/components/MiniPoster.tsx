import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { PosterImage } from './PosterImage';

/** Kleines Plakat. Das Gesicht an der Ecke zeigt, wer den Titel eingetragen hat. */
export function MiniPoster({ title, size = 'small' }: { title: CinemaTitle; size?: 'small' | 'normal' }) {
  const author = useCinemaRoom().memberOf(title.addedBy);
  return (
    <span className="fh-mini-poster">
      <PosterImage title={title.title} kind={title.kind} file={title.poster} size={size} />
      {author && <MemberAvatar name={author.name} color={author.color} title={`Eingetragen von ${author.name}`} />}
    </span>
  );
}
