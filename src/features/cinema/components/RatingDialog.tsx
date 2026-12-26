import { LockRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { CountedField } from '../../../components/molecules/CountedField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { scoreLabels } from '../constants/labels';
import { useRateTitle } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { DuoScope } from './DuoScope';
import { PosterImage } from './PosterImage';

/** „Wie war’s?“: Jede Person bewertet für sich. Die andere Note bleibt verdeckt, bis beide stehen. */
export function RatingDialog({ title, onDone, onClose }: { title: CinemaTitle; onDone: (rated: CinemaTitle) => void; onClose: () => void }) {
  const { me, partner } = useCinemaRoom();
  const rate = useRateTitle();
  const mine = title.ratings.find(rating => rating.memberId === me.id);
  const [score, setScore] = useState(mine?.score ?? 0);
  const [sentence, setSentence] = useState(mine?.sentence ?? '');
  const partnerRated = partner && title.ratings.some(rating => rating.memberId === partner.id);
  const submit = () => { if (score > 0) rate.mutate({ id: title.id, score, sentence }, { onSuccess: onDone }); };
  return (
    <ResponsiveDialog
      open
      eyebrow={title.title}
      title="Wie war’s?"
      onClose={onClose}
      onSubmit={submit}
      error={rate.error && errorMessage(rate.error, 'Die Note konnte nicht gespeichert werden.')}
      actions={<><Button onClick={onClose}>Später</Button><Button type="submit" variant="contained" disabled={score === 0 || rate.isPending}>{partnerRated ? 'Aufdecken' : 'Note abgeben'}</Button></>}
    >
      <DuoScope className="fh-rating">
        <div className="fh-rating-number" data-side="one">
          <span className="fh-only-wide"><PosterImage title={title.title} kind={title.kind} file={title.poster} /></span>
          <div aria-live="polite"><strong>{score || '?'}</strong><b>{score ? scoreLabels[score] : 'Deine Note'}</b></div>
        </div>
        <ChoiceChips
          className="fh-score"
          label="Deine Note von 1 bis 10"
          value={String(score)}
          onChange={value => setScore(Number(value))}
          options={scoreLabels.slice(1).map((name, index) => ({ value: String(index + 1), label: String(index + 1), name: `${index + 1}, ${name}` }))}
        />
        <CountedField id="cinema-sentence" label="Dein Satz dazu" optional multiline maxLength={160} value={sentence} onChange={setSentence} placeholder="Ich esse nie wieder rohe Rote Bete." />
        {partner && (
          <div className="fh-secret">
            <MemberAvatar name={partner.name} color={partner.color} />
            <span><b>{partner.name} hat {partnerRated ? 'schon' : 'noch nicht'} bewertet</b><small>{partnerRated ? 'Die Note siehst du, sobald deine steht.' : 'Aufgedeckt wird, wenn beide Noten stehen.'}</small></span>
            <LockRounded aria-hidden="true" />
          </div>
        )}
      </DuoScope>
    </ResponsiveDialog>
  );
}
