import { useState, type ReactNode } from 'react';
import { dropTarget } from '../../../hooks/useCardDrag';
import type { BoardView } from '../hooks/useBoardView';
import type { BoardCard, BoardKid } from '../types/board';
import { cellMagnets } from '../utils/boardCells';
import { BoardGrid } from './BoardGrid';
import { BoardPhone } from './BoardPhone';
import { BoardToasts } from './BoardToasts';
import { KidPlate } from './KidPlate';
import { MagnetChoice } from './MagnetChoice';

interface BoardSurfaceProps {
  view: BoardView;
  phone?: boolean;
  onEdit?: (card: BoardCard) => void;
  onMagnet?: (kid: BoardKid) => void;
  dropInto?: 'tasks' | 'rules' | null;
  /** Steht statt des Rasters, wenn noch keine Karte hängt. */
  empty: ReactNode;
}

/** Die Tafel selbst: Namensschilder, darunter Raster oder Handyzeilen. */
export function BoardSurface({ view, phone = false, onEdit, onMagnet, dropInto = null, empty }: BoardSurfaceProps) {
  const { week, sections, context, magnets, shownKids, isAdult, user } = view;
  const [choice, setChoice] = useState<{ anchor: HTMLElement; card: BoardCard; date: string } | null>(null);
  if (!week) return null;
  const actions = { freshId: magnets.freshId, onToggle: view.toggle, onChoose: (anchor: HTMLElement, card: BoardCard, date: string) => setChoice({ anchor, card, date }) };
  const layout = { ...actions, sections, context, weekStart: week.weekStart, onEdit: week.isCurrentWeek ? onEdit : undefined };
  const blank = sections.tasks.length + sections.rules.length === 0 && !dropInto;
  return (
    <section className={phone ? 'fh-board is-phone' : 'fh-glass fh-board'} aria-label="Tafel" {...dropTarget('board')}>
      <div className="fh-plates">
        {shownKids.map(kid => {
          const goal = view.goalOf(kid.id);
          const mayTouch = isAdult || kid.id === user?.id;
          return <KidPlate key={kid.id} kid={kid} goal={goal} onMagnet={onMagnet && mayTouch ? () => onMagnet(kid) : undefined} onGoal={mayTouch && goal.wish ? () => view.goal.open({ kid, wish: goal.wish! }) : undefined} />;
        })}
      </div>
      {blank ? empty : phone
        ? <BoardPhone {...layout} everyone={!view.kid} />
        : <div className="fh-board-scroll"><BoardGrid {...layout} own={view.own} dropInto={dropInto} /></div>}
      {choice && <MagnetChoice {...choice} magnets={cellMagnets(choice.card, choice.date, context)} onToggle={view.toggle} onClose={() => setChoice(null)} />}
      <BoardToasts view={view} />
    </section>
  );
}
