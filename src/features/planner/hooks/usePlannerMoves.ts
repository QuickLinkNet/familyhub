import { useRef } from 'react';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { formatDay } from '../../../utils/dates';
import { partLabel } from '../constants/magnetGroups';
import type { PlannerCell, PlannerItem, TrayMagnet } from '../types/planner';
import { landingPart, type PlannerMove } from '../utils/plannerWeek';
import { useMoveMagnet, usePinMagnet, useRemoveMagnet } from './usePlanner';

/** Toast und Rückgängig laufen sechs Sekunden, wie an der Tafel (Spec 23 §12.3). */
const undoMs = 6000;

/** Anheften, Umhängen und Abnehmen ohne Blatt: Der Planer zeigt es sofort, gespeichert wird nach der Rückgängig-Frist. */
export function usePlannerMoves(everyone: string[]) {
  const pin = usePinMagnet();
  const shift = useMoveMagnet();
  const removal = useRemoveMagnet();
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const count = useRef(0);

  const save = (move: PlannerMove) => {
    if (move.kind === 'pin') {
      const { face, asTask, cell, memberIds } = move;
      return pin.mutateAsync({ ...face, asTask, date: cell.date, dayPart: cell.part, time: null, memberIds, weekly: false, surprise: false });
    }
    const { ref, date } = move.item;
    return move.kind === 'move' ? shift.mutateAsync({ ref, from: date, cell: move.cell }) : removal.mutateAsync({ ref, date, always: move.always });
  };
  const moves = useUndoable<PlannerMove>({
    delayMs: undoMs,
    commit: move => {
      const job = save(move);
      saving.current = job.catch(() => undefined);
      return job;
    },
    failure: 'Der Magnet konnte nicht gespeichert werden.',
  });
  /** Hängt der Magnet noch in der Frist, ersetzt der neue Handgriff den alten. */
  const replace = (id: string, move: PlannerMove) => {
    if (moves.pending?.id === id) moves.undo();
    // Am Handy ist das „Klack“ auch zu spüren.
    if (move.kind !== 'remove') navigator.vibrate?.(15);
    moves.request(move);
  };

  return {
    moves,
    /** Gerade angeheftet oder umgehängt: fällt auf den Planer. */
    freshId: moves.pending && moves.pending.kind !== 'remove' ? moves.pending.id : null,
    isOpen: (id: string) => moves.marked.has(id),
    pin: ({ group, icon, title, asTask = false }: TrayMagnet, cell: PlannerCell) => {
      count.current += 1;
      const id = `neu-${count.current}`;
      replace(id, { id, kind: 'pin', face: { group, icon, title }, asTask, cell, memberIds: asTask ? [] : everyone });
    },
    /** `shown` ist der Magnet, wie er gerade hängt, auch wenn das noch nicht gespeichert ist. */
    move: (shown: PlannerItem, cell: PlannerCell) => {
      const part = landingPart(shown, cell);
      if (cell.date === shown.date && part === shown.dayPart) return;
      const before = moves.marked.get(shown.id);
      // Wird gerade gespeichert: Erst danach steht fest, welcher Termin gemeint ist.
      if (before && moves.pending?.id !== shown.id) return;
      const target = { date: cell.date, part };
      if (before?.kind === 'pin') replace(shown.id, { ...before, cell: target });
      else replace(shown.id, { id: shown.id, kind: 'move', item: before?.item ?? shown, cell: target });
    },
    remove: (item: PlannerItem, always: boolean) => moves.request({ id: item.id, kind: 'remove', item, always }),
    /** Speichert sofort, zum Beispiel bevor sich das Blatt zum Ändern öffnet. */
    settle: async () => { moves.flush(); await saving.current; },
  };
}

/** „Klack! Schwimmen hängt“ und darunter „Samstag Nachmittag“. */
export function plannerMoveText(move: PlannerMove) {
  const day = (date: string) => formatDay(date, { weekday: 'long' });
  const title = move.kind === 'pin' ? move.face.title : move.item.title;
  if (move.kind === 'remove') return { title: `„${title}“ abgenommen`, detail: move.always ? `ab ${day(move.item.date)}, für immer` : day(move.item.date) };
  const time = move.kind === 'move' ? move.item.time : null;
  return { title: `Klack! ${title} hängt`, detail: `${day(move.cell.date)} ${time ?? (move.cell.part ? partLabel(move.cell.part) : '')}`.trim() };
}
