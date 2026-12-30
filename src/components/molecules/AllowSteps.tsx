import { deviceKind, isInstalledApp, type DeviceKind } from '../../utils/device';
import type { MediaPart } from '../../utils/mediaAccess';

const article: Record<MediaPart, string> = { Kamera: 'die Kamera', Mikrofon: 'das Mikrofon' };
const steps: Record<DeviceKind | 'androidApp', (part: MediaPart) => string[]> = {
  android: part => ['Tippe links neben der Adresse auf das Symbol.', `Öffne „Berechtigungen“ und erlaube ${article[part]}.`],
  // Die installierte App hat keine Adresszeile und benutzt die Erlaubnis des Browsers.
  androidApp: part => ['Öffne Chrome und tippe oben rechts auf ⋮.', `Wähle „Einstellungen“, „Website-Einstellungen“, „${part}“.`, 'Tippe unter „Blockiert“ auf FamilyHub und dann auf „Zulassen“.'],
  ios: part => ['Öffne die Einstellungen, dann „Apps“ und „Safari“.', `Tippe auf „${part}“ und wähle „Erlauben“.`, 'Komm hierher zurück und versuche es noch einmal.'],
  desktop: part => ['Klicke links neben der Adresse auf das Symbol.', `Schalte ${article[part]} auf „Zulassen“.`],
};

/** Wie man Kamera oder Mikrofon auf genau diesem Gerät wieder erlaubt. `last` steht am Computer als letzter Rat. */
export function AllowSteps({ part, last }: { part: MediaPart; last?: string }) {
  const device = deviceKind();
  const kind = device === 'android' && isInstalledApp() ? 'androidApp' : device;
  return <ol>{[...steps[kind](part), ...(kind === 'desktop' && last ? [last] : [])].map(step => <li key={step}>{step}</li>)}</ol>;
}
