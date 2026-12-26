const storageKey = 'familyhub:last-shopping-list';

/** Die zuletzt benutzte Liste dieses Geräts. Dorthin geht auch der Scanner. */
export function lastListId(): string {
  try { return window.localStorage.getItem(storageKey) ?? ''; } catch { return ''; }
}

export function rememberList(id: string) {
  try { window.localStorage.setItem(storageKey, id); } catch { /* Dann gilt beim nächsten Mal die erste Liste. */ }
}
