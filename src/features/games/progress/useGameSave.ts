import { useEffect, useRef, useState } from 'react';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { createGameKeeper, type GameName } from './gameKeeper';
import { gameRemote } from './gameProgressApi';

export interface GameSave {
  /** Der Stand beim Öffnen. Das Spiel prüft selbst, was davon brauchbar ist. */
  initial: unknown;
  store: (save: object) => void;
}

/** So hießen die Stände, als sie noch für das ganze Gerät galten. */
const sharedKeys: Record<GameName, string> = {
  sternhafen: 'familyhub-sternhafen',
  wolkenwerft: 'familyhub-cloud-works',
  zahlenfunken: 'familyhub-zahlenfunken',
  golf: 'familyhub-golf'
};

/** Gesperrter Speicher soll erst beim Lesen auffallen, dort wird er abgefangen. */
const storage = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem: (key: string, text: string) => localStorage.setItem(key, text)
};

/** Spielstand der angemeldeten Person, auf jedem Gerät derselbe. `null`, solange er noch geholt wird. */
export function useGameSave(game: GameName, demo: boolean): GameSave | null {
  const memberId = useCurrentUser().user?.id;
  const [save, setSave] = useState<GameSave | null>(null);

  useEffect(() => {
    if (!demo && !memberId) return;
    const sharedKey = sharedKeys[game];
    const keeper = createGameKeeper(demo
      ? { localKey: `${sharedKey}-demo`, storage }
      : { localKey: `${sharedKey}:${memberId}`, sharedKey, storage, remote: gameRemote(game) });
    let open = true;
    void keeper.load().then(initial => { if (open) setSave({ initial, store: keeper.store }); });
    const leave = () => { if (document.hidden) keeper.flush(); };
    document.addEventListener('visibilitychange', leave);
    window.addEventListener('online', keeper.flush);
    return () => {
      open = false;
      document.removeEventListener('visibilitychange', leave);
      window.removeEventListener('online', keeper.flush);
      keeper.close();
      setSave(null);
    };
  }, [demo, game, memberId]);

  return save;
}

/** Speichert jede Änderung. Nur Öffnen und Anschauen zählt noch nicht als neuer Stand. */
export function useGameStore({ store }: GameSave, save: object) {
  const stored = useRef(save);
  useEffect(() => {
    if (stored.current === save) return;
    stored.current = save;
    store(save);
  }, [save, store]);
}
