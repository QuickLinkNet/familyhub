/** Liest, was `adb` meldet. Ohne Gerät prüfbar, siehe android-install.test.mjs. */

/** @returns {{ id: string, state: string }[]} */
export const parseDevices = text => text.split(/\r?\n/).slice(1).map(line => line.trim().split(/\s+/)).filter(([id, state]) => id && state).map(([id, state]) => ({ id, state }));

/** Personen auf dem Gerät. 0 ist das Elternprofil, auf Fire-Tablets sind die Kinder meist 10 und höher. @returns {number[]} */
export const parseUsers = text => [...text.matchAll(/UserInfo\{(\d+):/g)].map(([, id]) => Number(id));

/** Fassung des eingebauten Browserfensters, etwa „com.amazon.webview.chromium, 118.0.1“. */
export const parseWebView = text => /Current WebView package \(name, version\): \(([^)]+)\)/.exec(text)?.[1] ?? null;

/** Sucht genau ein bereites Gerät oder erklärt, was fehlt. */
export function pickDevice(devices, wanted = null) {
  const choice = wanted ? devices.filter(device => device.id === wanted) : devices;
  if (choice.length === 0) throw new Error('Kein Gerät gefunden. Steckt das Kabel, und ist USB-Debugging an?');
  if (choice.length > 1) throw new Error(`Mehrere Geräte: ${choice.map(device => device.id).join(', ')}. Wähle eins mit --device <Nummer>.`);
  const [device] = choice;
  if (device.state === 'unauthorized') throw new Error('Das Gerät fragt gerade, ob es diesem Computer vertrauen darf. Tippe dort auf „Zulassen“.');
  if (device.state !== 'device') throw new Error(`Das Gerät ist nicht bereit (${device.state}). Kabel kurz abziehen und wieder anstecken.`);
  return device.id;
}
