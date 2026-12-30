import { useCallback, useEffect, useState } from 'react';
import { apiGet } from '../../../../services/apiClient';
import type { HoleId } from '../model/hole';

/** Eine Bahn (wenigste Schläge) oder ein Rekord in Metern (GolfBoardService::METERS). */
export type BoardId = HoleId | 'long' | 'putt';
export interface BoardRow { memberId: string; name: string; color: string; value: number; /** Ohne Zielhilfe geschafft */ bare: boolean }
export type Boards = Record<BoardId, BoardRow[]>;

/** Bestenlisten der Familie, frisch bei jedem Öffnen. */
export function useBoards(): { boards: Boards | null; failed: boolean; reload: () => void } {
  const [boards, setBoards] = useState<Boards | null>(null);
  const [failed, setFailed] = useState(false);
  const reload = useCallback(() => {
    setFailed(false);
    apiGet<{ boards: { id: BoardId; rows: BoardRow[] }[] }>('/golf/boards').then(
      ({ boards: lists }) => setBoards(Object.fromEntries(lists.map(({ id, rows }) => [id, rows])) as Boards),
      () => setFailed(true)
    );
  }, []);
  useEffect(reload, [reload]);
  return { boards, failed, reload };
}
