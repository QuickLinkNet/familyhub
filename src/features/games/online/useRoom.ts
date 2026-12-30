import { useCallback, useRef, useState } from 'react';
import { errorMessage } from '../../../utils/errorMessage';
import { isOffline, offlineText, onlineApi, type Room } from './onlineApi';
import { usePolling } from '../../../hooks/usePolling';

/** Takt je Phase: im Spiel flott, sonst gemütlich. Das schont Tablet, Akku und Server. */
const pollMs = { waiting: 1500, playing: 700, finished: 2000, closed: 0 } as const;

/** Hält eine Online-Runde aktuell und schickt Züge. Ältere Antworten überschreiben nie einen neueren Stand. */
export function useRoom<TGame>(code: string, myId: string) {
  const [room, setRoom] = useState<Room<TGame> | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const version = useRef(-1);

  const apply = useCallback((next: Room<TGame>) => {
    if (next.version <= version.current) return;
    version.current = next.version;
    setRoom(next);
  }, []);

  const poll = useCallback(async () => {
    try {
      apply(await onlineApi.get<TGame>(code));
      setNotice(null);
    } catch (error) {
      setNotice(isOffline(error) ? offlineText : errorMessage(error, offlineText));
    }
  }, [apply, code]);
  const status = room?.status ?? 'waiting';
  usePolling(poll, pollMs[status], status !== 'closed');

  const run = useCallback(async (work: () => Promise<Room<TGame>>) => {
    setBusy(true);
    setActionError(null);
    try { apply(await work()); } catch (error) { setActionError(errorMessage(error, 'Das hat nicht geklappt. Versuch es gleich noch einmal.')); }
    setBusy(false);
  }, [apply]);
  const start = useCallback(() => void run(() => onlineApi.start<TGame>(code)), [code, run]);
  const move = useCallback((action: object) => void run(() => onlineApi.move<TGame>(code, action)), [code, run]);
  const leave = useCallback((then: () => void) => void onlineApi.leave(code).catch(() => undefined).finally(then), [code]);

  return {
    room, notice, actionError, busy, apply, start, move, leave,
    isHost: room?.hostId === myId,
    hostName: room?.players.find(player => player.id === room.hostId)?.name ?? 'Jemand'
  };
}

export type RoomControl<TGame> = ReturnType<typeof useRoom<TGame>>;
