import { useMemo, useState } from 'react';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { useActionFeedback } from '../../../hooks/useActionFeedback';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import type { BoardCard, BoardKid, MagnetShape } from '../types/board';
import { markId, type BoardContext } from '../utils/boardCells';
import { boardSections } from '../utils/boardView';
import { useBoard, useChooseMagnet, useTakeDownCard } from './useBoard';
import { useBoardGoals } from './useBoardGoals';
import { useGoalMoment } from './useGoalMoment';
import { useMagnetMoves } from './useMagnetMoves';

/** Alles, was Desktop, Handy und Wand gemeinsam brauchen: Woche, Kinder, Magnete, Ziele. */
export function useBoardView({ wall = false, phone = false } = {}) {
  const { user, isAdult } = useCurrentUser();
  const [day, setDay] = useState('');
  const [chosenKid, setKid] = useState<string | null>(null);
  const query = useBoard({ week: day, wall });
  const week = query.data;
  const feedback = useActionFeedback();
  const magnets = useMagnetMoves(week);
  const goals = useBoardGoals(magnets.unsavedFor);
  const goal = useGoalMoment({ isAdult, settle: magnets.settle, run: feedback.run });
  const chooseMagnet = useChooseMagnet();
  const removal = useTakeDownCard();
  const takeDown = useUndoable<BoardCard>({ delayMs: 6000, commit: card => removal.mutateAsync(card.id), failure: 'Die Karte konnte nicht abgenommen werden.' });

  const kids = week?.kids ?? [];
  const ownKid = kids.find(kid => kid.id === user?.id) ?? null;
  // Kinder starten mit ihrer eigenen Tafel, das Handy zeigt ein Kind auf einmal.
  const kid = chosenKid ?? (wall ? '' : ownKid?.id ?? (phone ? kids[0]?.id ?? '' : ''));
  const shownKids = kid ? kids.filter(entry => entry.id === kid) : kids;
  const context: BoardContext = { kids: shownKids, marks: magnets.marks, today: week?.today ?? '', isCurrentWeek: week?.isCurrentWeek ?? false, userId: user?.id, isAdult };
  const hanging = useMemo(() => (week?.cards ?? []).filter(card => !takeDown.marked.has(card.id)), [week, takeDown.marked]);

  const toggle = (card: BoardCard, forKid: BoardKid, date: string) => {
    const id = markId({ cardId: card.id, memberId: forKid.id, date });
    const wish = magnets.marks.has(id) ? null : goals.reachedWith(forKid.id, card.stars);
    magnets.toggle(card, forKid, date);
    if (wish) goal.celebrate({ markId: id, kid: forKid, wish });
  };
  const setShape = (forKid: BoardKid, shape: MagnetShape) => {
    if (forKid.magnet !== shape) void feedback.run(() => chooseMagnet.mutateAsync({ memberId: forKid.id, shape }), { failure: 'Der Magnet konnte nicht gewechselt werden.' });
  };

  return {
    query,
    week,
    user,
    isAdult,
    kids,
    shownKids,
    ownKid,
    kid,
    setKid,
    /** „Meine Tafel“: das angemeldete Kind sieht nur sich. */
    own: ownKid !== null && kid === ownKid.id,
    setDay,
    context,
    sections: boardSections(hanging, context, !kid),
    isEmpty: hanging.length === 0,
    toggle,
    magnets,
    goalOf: goals.goalOf,
    goal: { ...goal, moment: goal.moment && (!goal.moment.markId || magnets.marks.has(goal.moment.markId)) ? goal.moment : null },
    takeDown,
    setShape,
    feedback,
  };
}

export type BoardView = ReturnType<typeof useBoardView>;
