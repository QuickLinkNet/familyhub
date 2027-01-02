import { CheckRounded, GroupRounded, LockRounded, RepeatRounded } from '@mui/icons-material';
import type { ButtonBaseProps } from '@mui/material';
import { AvatarStack } from '../../../components/atoms/AvatarStack';
import type { PlannerItem, PlannerPerson } from '../types/planner';
import { itemFace } from '../utils/guessMagnet';
import { itemSentence, peopleOf } from '../utils/plannerText';
import { MagnetTile } from './MagnetTile';

interface PlannerMagnetProps extends Omit<ButtonBaseProps, 'children' | 'onClick'> {
  item: PlannerItem;
  people: PlannerPerson[];
  form: 'big' | 'wide';
  /** Gerade angeheftet: fällt auf den Planer. */
  fresh?: boolean;
  onOpen: (item: PlannerItem) => void;
}

/** Ein hängender Magnet mit Uhrzeit, „jede Woche“, Überraschung und wer dabei ist. */
export function PlannerMagnet({ item, people, form, fresh = false, onOpen, className = '', ...rest }: PlannerMagnetProps) {
  const who = peopleOf(item, people);
  const state = `${item.done ? ' is-done' : ''}${item.hidden ? ' is-hidden' : ''}${fresh ? ' is-fresh' : ''}`;
  return (
    <MagnetTile
      {...rest}
      face={itemFace(item)}
      form={form}
      className={`${className}${state}`}
      aria-label={itemSentence(item, people)}
      onClick={() => onOpen(item)}
      meta={<>
        {item.time && <time>{item.time.replace(/^0/, '')}</time>}
        {item.done && <CheckRounded />}
        {item.repeat && <RepeatRounded />}
        {item.private && !item.hidden && <LockRounded />}
        {item.surprise && !item.hidden && <span>🎁</span>}
        {who === 'all' ? <GroupRounded className="fh-tile-all" /> : <AvatarStack people={who} size={22} max={form === 'wide' ? 2 : 3} />}
      </>}
    />
  );
}
