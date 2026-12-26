import { ArrowDownwardRounded, ArrowUpwardRounded, DragIndicatorRounded } from '@mui/icons-material';
import { Button, IconButton } from '@mui/material';
import { useState } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { kindLabels } from '../constants/labels';
import { useSaveOrder } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import { useSortableList } from '../hooks/useSortableList';
import type { CinemaTitle, TitleKind } from '../types/cinema';
import { moveEntry, urgencyOf } from '../utils/ranking';
import { DuoScope } from './DuoScope';
import { FlameScale } from './FlameScale';
import { MiniPoster } from './MiniPoster';

/** Die eigene Liste von Hand ordnen: am Griff ziehen oder mit den Pfeilen. */
export function SortDialog({ titles, kind, onClose }: { titles: CinemaTitle[]; kind: TitleKind; onClose: () => void }) {
  const { me } = useCinemaRoom();
  const save = useSaveOrder();
  const [entries, setEntries] = useState(() => titles.map(title => ({ id: title.id, urgency: urgencyOf(title, me.id), title })));
  const move = (from: number, to: number) => setEntries(current => moveEntry(current, from, to));
  const { list, active, start } = useSortableList(move);
  const submit = () => save.mutate(entries.map(({ id, urgency }) => ({ id, urgency })), { onSuccess: onClose });
  return (
    <ResponsiveDialog
      open
      eyebrow="Nur deine Reihenfolge"
      title={`Deine ${kindLabels[kind].many} sortieren`}
      onClose={onClose}
      onSubmit={submit}
      error={save.error && errorMessage(save.error, 'Die Reihenfolge konnte nicht gespeichert werden.')}
      actions={<><Button onClick={onClose}>Abbrechen</Button><Button type="submit" variant="contained" disabled={save.isPending}>Speichern</Button></>}
    >
      <p className="fh-cine-hint">Ziehst du einen Titel zu den dringenderen, bekommt er deren Flammen.</p>
      <DuoScope>
        <ol className="fh-sort-list" ref={list}>
          {entries.map(({ id, urgency, title }, index) => (
            <li key={id} className={active === index ? 'is-dragged' : undefined}>
              <span className="fh-sort-grip" onPointerDown={start(index)} aria-hidden="true"><DragIndicatorRounded /></span>
              <span className="fh-rank-place">{index + 1}</span>
              <MiniPoster title={title} />
              <span className="fh-rank-text"><b>{title.title}</b><FlameScale memberId={me.id} value={urgency} /></span>
              <IconButton aria-label={`${title.title} höher`} disabled={index === 0} onClick={() => move(index, index - 1)}><ArrowUpwardRounded /></IconButton>
              <IconButton aria-label={`${title.title} tiefer`} disabled={index === entries.length - 1} onClick={() => move(index, index + 1)}><ArrowDownwardRounded /></IconButton>
            </li>
          ))}
        </ol>
      </DuoScope>
    </ResponsiveDialog>
  );
}
