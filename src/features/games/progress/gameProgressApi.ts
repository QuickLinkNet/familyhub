import { apiGet, apiPut } from '../../../services/apiClient';
import { joinSave, splitSave, type GameName, type GameRecord, type GameRemote } from './gameKeeper';

interface StoredRecord extends Pick<GameRecord, 'solved' | 'best' | 'savedAt'> {
  /** Der angefangene Spielstand als JSON-Text, der Server schaut nicht hinein. */
  state: string | null;
}

/** Spiele einer Person mit Leveln, für die Eltern. */
export interface MemberGame { game: GameName; levels: number; solved: number; upTo: number }

const fromStored = ({ state, ...record }: StoredRecord): GameRecord => splitSave({ ...(state ? JSON.parse(state) : {}), ...record });

export const gameRemote = (game: GameName): GameRemote => ({
  load: async () => fromStored(await apiGet<StoredRecord>(`/games/progress/${game}`)),
  save: async record => {
    const { solved, best, savedAt, ...state } = joinSave(record);
    return fromStored(await apiPut<StoredRecord>(`/games/progress/${game}`, { solved, best, savedAt, state: JSON.stringify(state) }));
  }
});

export const getMemberGames = (memberId: string, signal?: AbortSignal) => apiGet<MemberGame[]>(`/family-members/${memberId}/games`, signal);
export const catchUpGame = (memberId: string, game: GameName, upTo: number) => apiPut<MemberGame[]>(`/family-members/${memberId}/games/${game}`, { upTo });
