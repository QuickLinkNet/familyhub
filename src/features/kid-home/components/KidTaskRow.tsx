import { CheckRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { ConfettiBurst } from '../../../components/atoms/ConfettiBurst';
import { Stars } from '../../../components/atoms/Stars';
import type { DayEntry } from '../../tasks/hooks/useDayBoard';
import { taskEmoji } from '../utils/taskEmoji';

interface KidTaskRowProps {
  entry: DayEntry;
  fresh: boolean;
  onComplete: (entry: DayEntry) => void;
}

/** Ganze Zeile ist Tippfläche (≥ 76 px). Häkchen wie überall (`fh-check-box`), nur größer. */
export function KidTaskRow({ entry, fresh, onComplete }: KidTaskRowProps) {
  const checked = entry.done || entry.waiting;
  const note = entry.waiting ? 'Wartet aufs Okay' : entry.overdue ? 'Von gestern' : null;
  return (
    <ButtonBase
      component="div"
      role="checkbox"
      aria-checked={checked}
      aria-disabled={checked || !entry.allowed}
      className={`fh-kid-task${checked ? ' is-done' : ''}${fresh ? ' is-fresh' : ''}`}
      onClick={() => onComplete(entry)}
    >
      <span className={`fh-check-box${checked ? ' is-checked' : ''}`} aria-hidden="true">{checked && <CheckRounded />}</span>
      <span className="fh-kid-task-emoji" aria-hidden="true">{taskEmoji(entry.title)}</span>
      <span className="fh-kid-task-text"><strong>{entry.title}</strong>{note && !entry.done && <small>{note}</small>}</span>
      {entry.points > 0 && <span className="fh-kid-task-stars"><Stars value={entry.points} signed /></span>}
      {fresh && <ConfettiBurst />}
    </ButtonBase>
  );
}
