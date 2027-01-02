import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export type BoardSide = 'aufgaben' | 'woche';

const storageKey = 'familyhub:board-side';
const isSide = (value: string | null): value is BoardSide => value === 'aufgaben' || value === 'woche';
const remembered = () => { try { return localStorage.getItem(storageKey); } catch { return null; } };

/** Welche Seite der Tafel offen ist. Steht in der Adresse, sonst zählt die zuletzt geöffnete auf diesem Gerät. */
export function useBoardSide() {
  const [params, setParams] = useSearchParams();
  const wanted = params.get('seite');
  const stored = remembered();
  const side: BoardSide = isSide(wanted) ? wanted : isSide(stored) ? stored : 'aufgaben';
  useEffect(() => { try { localStorage.setItem(storageKey, side); } catch { /* Dann startet die Tafel mit den Aufgaben. */ } }, [side]);
  const setSide = (next: BoardSide) => setParams(current => { current.set('seite', next); return current; }, { replace: true });
  return { side, setSide };
}
