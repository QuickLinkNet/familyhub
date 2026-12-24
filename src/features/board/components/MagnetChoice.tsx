import { ButtonBase, Popover } from '@mui/material';
import { formatDay } from '../../../utils/dates';
import type { BoardCard, BoardKid } from '../types/board';
import type { CellMagnet } from '../utils/boardCells';
import { Magnet } from './Magnet';

interface MagnetChoiceProps {
  anchor: HTMLElement;
  card: BoardCard;
  date: string;
  magnets: CellMagnet[];
  onToggle: (card: BoardCard, kid: BoardKid, date: string) => void;
  onClose: () => void;
}

/** „Wer war es?“ mit großen Magneten, wenn mehrere Kinder in einem Feld hängen. */
export function MagnetChoice({ anchor, card, date, magnets, onToggle, onClose }: MagnetChoiceProps) {
  const day = formatDay(date, { weekday: 'long' });
  return (
    <Popover
      open
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: 'center', horizontal: 'center' }}
      transformOrigin={{ vertical: 'center', horizontal: 'center' }}
      slotProps={{ paper: { className: 'fh-magnet-choice', role: 'dialog', 'aria-label': `${card.title}, ${day}: Wer war es?` } }}
    >
      <p><b>{card.title}</b><small>{day}</small></p>
      <div>
        {magnets.filter(magnet => magnet.editable).map(({ kid, state }) => (
          <ButtonBase key={kid.id} aria-pressed={state === 'set'} onClick={() => { onClose(); onToggle(card, kid, date); }}>
            <Magnet kid={kid} size="large" state={state === 'set' ? 'set' : 'open'} />
            {kid.name}
          </ButtonBase>
        ))}
      </div>
    </Popover>
  );
}
