import { quickRequest as request } from '../../../services/quickRequest';

export { isOffline } from '../../../services/quickRequest';

export type RoomStatus = 'waiting' | 'playing' | 'finished' | 'closed';

export interface RoomPlayer { id: string; name: string; color: string }

/** Eine Online-Runde. `TGame` ist die Sicht, die der Server für das jeweilige Spiel liefert. */
export interface Room<TGame = unknown> {
  code: string;
  status: RoomStatus;
  hostId: string;
  /** Zählt jede Änderung. */
  version: number;
  label: string;
  maxPlayers: number;
  /** In Sitzreihenfolge. */
  players: RoomPlayer[];
  game: TGame | null;
}

export const onlineApi = {
  list: (game: string) => request<Room[]>('GET', `/games/${game}/rooms`),
  /** `options`: was beim Eröffnen gewählt wurde, das prüft jedes Spiel selbst. */
  open: (game: string, options: object = {}) => request<Room>('POST', `/games/${game}/rooms`, options),
  get: <T>(code: string) => request<Room<T>>('GET', `/game-rooms/${code}`),
  join: (code: string) => request<Room>('POST', `/game-rooms/${code}/join`, {}),
  start: <T>(code: string) => request<Room<T>>('POST', `/game-rooms/${code}/start`, {}),
  move: <T>(code: string, action: object) => request<Room<T>>('POST', `/game-rooms/${code}/moves`, action),
  leave: (code: string) => request<void>('POST', `/game-rooms/${code}/leave`, {})
};

export const offlineText = 'Keine Verbindung. Gleich geht es weiter …';
