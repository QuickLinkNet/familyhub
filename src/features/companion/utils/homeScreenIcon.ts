/** Adresse, die im Symbol steckt. Alles hinter der Raute bleibt im Gerät und wird nie mit einer Anfrage verschickt. */
export const startAddress = (key: string) => `/start#${key}`;

export const startKeyFrom = (hash: string) => {
  const key = hash.replace(/^#/, '');
  return /^[\w-]{43}$/.test(key) ? key : null;
};

/**
 * Solange diese Seite offen ist, legt „Zum Startbildschirm“ ein Symbol mit genau dieser Adresse und dem Namen des Kindes an.
 * Mit App-Manifest würde der Browser stattdessen die Startseite ablegen. Gibt das Aufräumen zurück.
 */
export function prepareHomeScreenIcon(name: string): () => void {
  const manifest = document.querySelector('link[rel="manifest"]');
  const place = manifest?.parentNode;
  manifest?.remove();
  const undo = ['application-name', 'apple-mobile-web-app-title'].map(key => {
    const known = document.querySelector<HTMLMetaElement>(`meta[name="${key}"]`);
    const meta = known ?? document.head.appendChild(Object.assign(document.createElement('meta'), { name: key }));
    const before = meta.content;
    meta.content = name;
    return () => { if (known) meta.content = before; else meta.remove(); };
  });
  return () => {
    undo.forEach(restore => restore());
    if (manifest && place) place.appendChild(manifest);
  };
}
