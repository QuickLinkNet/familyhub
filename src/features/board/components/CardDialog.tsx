import { DeleteOutlineRounded, PushPinRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { StarPicker } from '../../../components/molecules/StarPicker';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { isRuleGroup } from '../constants/cardGroups';
import { usePinCards, useUpdateCard } from '../hooks/useBoard';
import { useCardSchedule } from '../hooks/useCardSchedule';
import type { BoardCard, BoardKid, CardDraft } from '../types/board';
import { CardFaceFields } from './CardFaceFields';
import { CardScheduleFields } from './CardScheduleFields';
import { CardStrip } from './CardStrip';

export type CardJob = { kind: 'pin'; cards: CardDraft[] } | { kind: 'own' } | { kind: 'edit'; card: BoardCard };

interface CardDialogProps {
  job: CardJob;
  kids: BoardKid[];
  onTakeDown: (card: BoardCard) => void;
  onDone: (message: string) => void;
  onClose: () => void;
}

const blankCard: CardDraft = { key: null, group: 'haushalt', icon: '⭐', title: '', stars: 1, isPrivate: false };
const maxStars = 10;

/** Karte anheften, eigene Karte beschriften oder eine hängende Karte ändern. */
export function CardDialog({ job, kids, onTakeDown, onDone, onClose }: CardDialogProps) {
  const editing = job.kind === 'edit' ? job.card : null;
  const [cards, setCards] = useState<CardDraft[]>(() => (job.kind === 'pin' ? job.cards : [editing ?? blankCard]));
  const schedule = useCardSchedule(kids, editing?.members, cards.length > 1);
  const pin = usePinCards();
  const update = useUpdateCard();
  const pending = pin.isPending || update.isPending;
  const failure = pin.error ?? update.error;
  const [first] = cards;
  const single = cards.length === 1;
  const writable = job.kind === 'own' || (editing !== null && !editing.key);
  const ready = schedule.ready && cards.every(card => card.title.trim().length >= 2 && card.stars >= 1);

  const save = () => {
    if (!ready || pending) return;
    const { members } = schedule;
    const clean = cards.map(({ id, key, group, icon, title, stars, isPrivate }) => ({ id, key, group, icon, title: title.trim(), stars, isPrivate }));
    if (editing) update.mutate({ id: editing.id, card: { ...clean[0], members } }, { onSuccess: () => onDone(`„${clean[0].title}“ ist geändert.`) });
    else pin.mutate({ cards: clean, members }, { onSuccess: () => onDone(single ? `Klack! „${clean[0].title}“ hängt an der Tafel.` : `Klack! ${clean.length} Karten hängen an der Tafel.`) });
  };

  return (
    <ResponsiveDialog
      open
      eyebrow={editing ? 'Karte an der Tafel' : 'Kartenkasten'}
      title={editing ? 'Karte ändern' : job.kind === 'own' ? 'Eigene Karte beschriften' : single ? 'Karte anheften' : `${cards.length} Karten anheften`}
      onClose={onClose}
      onSubmit={save}
      error={failure && errorMessage(failure, 'Die Karte konnte nicht gespeichert werden.')}
      actions={<>
        {editing && <Button className="is-start" color="error" startIcon={<DeleteOutlineRounded />} disabled={pending} onClick={() => onTakeDown(editing)}>Von der Tafel nehmen</Button>}
        <Button type="submit" variant="contained" startIcon={<PushPinRounded />} disabled={!ready || pending}>{editing ? 'Speichern' : 'Anheften'}</Button>
      </>}
    >
      <div className={`fh-card-preview${single ? '' : ' is-many'}`}>
        {cards.map((card, index) => <CardStrip key={card.key ?? card.id ?? index} card={{ ...card, title: card.title || 'Deine Karte' }} showStars />)}
      </div>
      {writable && <CardFaceFields face={first} onChange={face => setCards([{ ...first, ...face, stars: isRuleGroup(face.group) ? 1 : face.stars }])} />}
      <CardScheduleFields schedule={schedule} />
      {single && (isRuleGroup(first.group)
        ? <p className="fh-form-hint">💛 Regeln bringen immer einen Stern. Die Magnete setzen nur Eltern.</p>
        : <FormField label="Sterne pro Magnet"><StarPicker label="Sterne pro Magnet" presets={[1, 2, 3, 5]} max={maxStars} value={first.stars} onChange={stars => setCards([{ ...first, stars }])} /></FormField>)}
      {!writable && cards.some(card => card.isPrivate) && <p className="fh-form-hint">🔒 Vertraulich: Nur ihr und das Kind seht diese Karte. Sie hängt nie am Wandbildschirm.</p>}
    </ResponsiveDialog>
  );
}
