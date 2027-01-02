import type { DayPart, MagnetFace, PlannerCell, PlannerItem, PlannerRibbon, PlannerWeek } from '../types/planner';

/** Was noch nicht gespeichert ist, sechs Sekunden lang mit Rückgängig. */
export type PlannerMove =
  | { id: string; kind: 'pin'; face: MagnetFace; asTask: boolean; cell: PlannerCell; memberIds: string[] }
  | { id: string; kind: 'move'; item: PlannerItem; cell: PlannerCell }
  | { id: string; kind: 'remove'; item: PlannerItem; always: boolean };

/** Mit Uhrzeit zählt nur der Tag, der Abschnitt ergibt sich aus der Uhrzeit. */
export const landingPart = (item: Pick<PlannerItem, 'time' | 'dayPart'>, cell: PlannerCell): DayPart | null => (item.time ? item.dayPart : cell.part ?? item.dayPart);

const pinned = ({ id, face, asTask, cell, memberIds }: Extract<PlannerMove, { kind: 'pin' }>): PlannerItem => ({
  ...face, id, ref: id, kind: asTask ? 'TASK' : 'EVENT', date: cell.date, dayPart: cell.part, memberIds,
  time: null, endTime: null, location: null, repeat: null, surprise: false, private: false, hidden: false, done: false, editable: true,
});

/** Die Woche, wie sie nach den offenen Handgriffen aussieht. */
export function applyMoves(week: PlannerWeek, moves: PlannerMove[]): PlannerWeek {
  if (moves.length === 0) return week;
  const removed = moves.filter(move => move.kind === 'remove');
  const gone = (item: PlannerItem) => removed.some(({ item: taken, always }) => (always ? item.ref === taken.ref && item.date >= taken.date : item.id === taken.id));
  const moved = new Map(moves.flatMap(move => (move.kind === 'move' ? [[move.id, move] as const] : [])));
  const shift = (item: PlannerItem) => {
    const move = moved.get(item.id);
    return move ? { ...item, date: move.cell.date, dayPart: landingPart(item, move.cell) } : item;
  };
  return {
    ...week,
    magnets: [...week.magnets.filter(item => !gone(item)).map(shift), ...moves.flatMap(move => (move.kind === 'pin' ? [pinned(move)] : []))],
    ribbons: week.ribbons.filter(item => !gone(item)),
  };
}

export const magnetsAt = (magnets: PlannerItem[], { date, part }: PlannerCell) => magnets.filter(item => item.date === date && item.dayPart === part);

export interface LaneSlot { start: number; span: number; ribbon: PlannerRibbon | null }

/** Verteilt Bänder auf möglichst wenige Zeilen. Lücken sind leere Felder, damit daraus Tabellenzellen werden. */
export function ribbonLanes(ribbons: PlannerRibbon[], days: string[]): LaneSlot[][] {
  const lanes: LaneSlot[][] = [];
  const last = days.length - 1;
  const spans = ribbons.map(ribbon => {
    const start = Math.max(0, days.indexOf(ribbon.date));
    const end = ribbon.until > days[last] ? last : days.indexOf(ribbon.until);
    return { ribbon, start, span: end - start + 1 };
  }).sort((a, b) => a.start - b.start || b.span - a.span);
  for (const slot of spans) {
    const lane = lanes.find(entries => entries[entries.length - 1].start + entries[entries.length - 1].span <= slot.start);
    if (lane) lane.push(slot); else lanes.push([slot]);
  }
  return lanes.map(lane => {
    const full: LaneSlot[] = [];
    let next = 0;
    for (const slot of lane) {
      if (slot.start > next) full.push({ start: next, span: slot.start - next, ribbon: null });
      full.push(slot);
      next = slot.start + slot.span;
    }
    if (next <= last) full.push({ start: next, span: last + 1 - next, ribbon: null });
    return full;
  });
}
