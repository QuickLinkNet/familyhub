import { Button } from '@mui/material';
import { useEffect } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { useUncoverTitle } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { buildReview, judgedTitles, seenTitles, yearTotals } from '../utils/review';
import { points } from '../utils/texts';
import { CurtainStage } from './CurtainStage';
import { PosterImage } from './PosterImage';

function verdict(gap: number) {
  if (gap === 0) return 'Genau gleich!';
  if (gap <= 2) return `Nur ${points(gap)} auseinander`;
  return gap <= 4 ? `${points(gap)} auseinander. Redet ihr drüber?` : `Streitfall! ${points(gap)} auseinander`;
}

/** Der große Moment: Beide Noten drehen sich gleichzeitig um. */
export function RevealDialog({ title, onClose }: { title: CinemaTitle; onClose: () => void }) {
  const { members, titles } = useCinemaRoom();
  const uncover = useUncoverTitle();
  const { id, isUncovered } = title;
  // Einmal gesehen ist gesehen. Klappt das Merken nicht, kommt der Moment eben noch einmal.
  useEffect(() => { if (!isUncovered) uncover.mutate(id); }, [id]);

  const cards = members.flatMap(member => {
    const rating = title.ratings.find(entry => entry.memberId === member.id);
    return rating?.score ? [{ member, score: rating.score, sentence: rating.sentence }] : [];
  });
  const judged = judgedTitles(titles, members, title.kind);
  const isFavourite = buildReview(judged, members)?.favourites.both.title.id === id;
  return (
    <CurtainStage label={`Eure Noten für ${title.title}`} onClose={onClose} open>
      <div className="fh-reveal">
        <PosterImage title={title.title} kind={title.kind} file={title.poster} />
        <h2>{title.title}</h2>
        <div className="fh-reveal-cards">
          {cards.map(({ member, score, sentence }, index) => (
            <div key={member.id} className="fh-reveal-card" data-side={index === 0 ? 'one' : 'two'}>
              <MemberAvatar name={member.name} color={member.color} />
              <small>{member.name}</small>
              <strong>{score}</strong>
              {sentence && <p>„{sentence}“</p>}
            </div>
          ))}
        </div>
        {cards.length > 1 && <p className="fh-stage-call">{verdict(Math.abs(cards[0].score - cards[1].score))}</p>}
        {isFavourite && <p className="fh-stage-note">Neue Nummer 1 in euren Lieblingen {yearTotals(seenTitles(titles, title.kind)).year}</p>}
        <Button className="is-light" onClick={onClose}>Weiter reden</Button>
      </div>
    </CurtainStage>
  );
}
