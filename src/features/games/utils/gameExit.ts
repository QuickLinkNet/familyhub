/** Eine Spielseite, nicht die Übersicht. */
const isGame = (path: string) => path.startsWith('/games/') && path !== '/games/library-demo';

interface Place { pathname: string; search: string }

/** Führt der Wechsel aus dem Spiel oder aus einer laufenden Runde (`?modus=…`) heraus? Zwischen Spielen und beim Anmelden wird nicht gefragt. */
export function leavesGame(current: Place, next: Place) {
  if (!isGame(current.pathname) || next.pathname === '/login') return false;
  if (current.pathname === next.pathname) return current.search !== '' && next.search === '';
  return !isGame(next.pathname);
}

/** Für Knöpfe nach dem Spielende: Wer dort „Spiele“ antippt, meint es auch so. */
export const leaveGameState = { leaveGame: true };

export const wantsToLeave = (state: unknown) => (state as typeof leaveGameState | null)?.leaveGame === true;
