import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useSetWish } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { urgencyOf } from '../utils/ranking';
import { shortFacts } from '../utils/texts';
import { DuoScope } from './DuoScope';
import { PosterImage } from './PosterImage';
import { UrgencyPicker } from './UrgencyPicker';

interface WishDialogProps {
  title: CinemaTitle;
  /** Wie viele Titel danach noch warten. */
  remaining: number;
  onDone: () => void;
  onClose: () => void;
}

/** Neuer Titel von der anderen Person: einmal tippen, dann kommt gleich der nächste. */
export function WishDialog({ title, remaining, onDone, onClose }: WishDialogProps) {
  const { me, memberOf, run } = useCinemaRoom();
  const wish = useSetWish();
  const author = memberOf(title.addedBy);
  const choose = async (urgency: number) => {
    if (await run(() => wish.mutateAsync({ id: title.id, urgency }), { failure: 'Das konnte nicht gespeichert werden.' })) onDone();
  };
  return (
    <ResponsiveDialog open eyebrow={remaining > 0 ? `Danach noch ${remaining}` : 'Neu im Heimkino'} title="Wie dringend ist dir das?" onClose={onClose}>
      <DuoScope>
        <div className="fh-title-line">
          <PosterImage title={title.title} kind={title.kind} file={title.poster} />
          <div>
            <h3>{title.title}</h3>
            <p>{[shortFacts(title), title.year].filter(Boolean).join(' · ')}</p>
            {title.overview && <p className="fh-title-story">{title.overview}</p>}
            {author && author.id !== me.id && <div className="fh-title-author"><MemberAvatar name={author.name} color={author.color} />Von {author.name}</div>}
          </div>
        </div>
        <UrgencyPicker label="Wie dringend ist dir das?" value={urgencyOf(title, me.id)} onChange={urgency => void choose(urgency)} />
      </DuoScope>
    </ResponsiveDialog>
  );
}
