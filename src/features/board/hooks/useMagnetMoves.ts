import { useMemo, useRef } from 'react';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { formatDay } from '../../../utils/dates';
import type { BoardCard, BoardKid, BoardWeek } from '../types/board';
import { markId } from '../utils/boardCells';
import { useChangeMagnet } from './useBoard';

export interface MagnetMove { id: string; set: boolean; card: BoardCard; kid: BoardKid; date: string }

/** Toast und Rückgängig laufen sechs Sekunden (Spec 23 §12.3). */
const undoMs = 6000;

/** Magnete setzen und abnehmen: Die Tafel zeigt es sofort, gespeichert wird nach der Rückgängig-Frist. */
export function useMagnetMoves(week: BoardWeek | undefined) {
  const change = useChangeMagnet();
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const moves = useUndoable<MagnetMove>({
    delayMs: undoMs,
    commit: ({ set, card, kid, date }) => {
      saving.current = change.mutateAsync({ set, cardId: card.id, memberId: kid.id, date });
      return saving.current;
    },
    failure: 'Der Magnet konnte nicht gespeichert werden.',
  });
  const saved = useMemo(() => new Set((week?.marks ?? []).map(markId)), [week]);
  const marks = useMemo(() => {
    const all = new Set(saved);
    moves.marked.forEach(({ id, set }) => { if (set) all.add(id); else all.delete(id); });
    return all;
  }, [saved, moves.marked]);

  const toggle = (card: BoardCard, kid: BoardKid, date: string) => {
    const id = markId({ cardId: card.id, memberId: kid.id, date });
    const set = !marks.has(id);
    // Noch nicht gespeichert: Der zweite Tipp nimmt den ersten einfach zurück.
    if (moves.pending?.id === id) { moves.undo(); return { set }; }
    moves.request({ id, set, card, kid, date });
    // Am Handy ist das „Klack“ auch zu spüren.
    if (set) navigator.vibrate?.(15);
    return { set };
  };

  return {
    moves,
    marks,
    toggle,
    /** Speichert den letzten Magneten sofort, zum Beispiel bevor ein Wunsch eingelöst wird. */
    settle: async () => { moves.flush(); await saving.current; },
    /** Gerade gesetzt: fällt auf die Tafel und bekommt den Funkenkranz. */
    freshId: moves.pending?.set ? moves.pending.id : null,
    /** Sterne, die schon hängen, aber noch nicht beim Server sind. */
    unsavedFor: (kidId: string) => [...moves.marked.values()]
      .filter(move => move.kid.id === kidId && move.set !== saved.has(move.id))
      .reduce((sum, move) => sum + (move.set ? move.card.stars : -move.card.stars), 0),
  };
}

/** „Klack! Paul bekommt 1 Stern“ und darunter „Haustier füttern · Freitag“. */
export function moveMessage({ set, card, kid, date }: MagnetMove, ownId: string | undefined) {
  const own = kid.id === ownId;
  const stars = `${card.stars} ${card.stars === 1 ? 'Stern' : 'Sterne'}`;
  return {
    title: set ? `Klack! ${own ? 'Du bekommst' : `${kid.name} bekommt`} ${stars}` : `Magnet abgenommen${own ? '' : ` bei ${kid.name}`}`,
    detail: `${card.title} · ${formatDay(date, { weekday: 'long' })}`,
  };
}
