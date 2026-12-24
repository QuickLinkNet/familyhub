import type { AuthUser } from '../../auth/types/auth';
import { useBoard } from '../../board/hooks/useBoard';
import { useMagnetMoves } from '../../board/hooks/useMagnetMoves';
import { cellMagnets, markId } from '../../board/utils/boardCells';
import { boardSections } from '../../board/utils/boardView';
import type { KidTask } from '../types/kidTask';

/** Heutige Tafelkarten für „Mein Tag“. Ein Haken setzt denselben Magneten wie an der Tafel (Spec 23 §12.5). */
export function useKidMagnets(user: AuthUser | null) {
  const query = useBoard();
  const week = query.data;
  const magnets = useMagnetMoves(week);
  const kid = week?.kids.find(entry => entry.id === user?.id);
  const context = week && kid && { kids: [kid], marks: magnets.marks, today: week.today, isCurrentWeek: week.isCurrentWeek, userId: kid.id, isAdult: false };
  const tasks: KidTask[] = !week || !kid || !context ? [] : boardSections(week.cards, context, false).tasks.flatMap(card => {
    const [magnet] = cellMagnets(card, week.today, context);
    return magnet ? [{
      id: markId({ cardId: card.id, memberId: kid.id, date: week.today }),
      title: card.title,
      emoji: card.icon,
      points: card.stars,
      done: magnet.state === 'set',
      waiting: false,
      overdue: false,
      allowed: magnet.editable,
      complete: () => { magnets.toggle(card, kid, week.today); },
    }] : [];
  });
  return { tasks, magnets, unsaved: kid ? magnets.unsavedFor(kid.id) : 0, isLoading: query.isLoading };
}
