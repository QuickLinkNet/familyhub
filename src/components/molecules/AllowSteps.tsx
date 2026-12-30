import { deviceKind, isAndroidShell, isInstalledApp, type DeviceKind } from '../../utils/device';
import type { MediaPart } from '../../utils/mediaAccess';

const article: Record<MediaPart, string> = { Kamera: 'die Kamera', Mikrofon: 'das Mikrofon' };
const steps: Record<DeviceKind | 'androidApp' | 'androidSettings' | 'androidShell', (part: MediaPart) => string[]> = {
  android: part => ['Tippe links neben der Adresse auf das Symbol.', `Öffne „Berechtigungen“ und erlaube ${article[part]}.`],
  // Die installierte App hat keine Adresszeile und benutzt die Erlaubnis des Browsers.
  androidApp: part => ['Öffne Chrome und tippe oben rechts auf ⋮.', `Wähle „Einstellungen“, „Website-Einstellungen“, „${part}“.`, 'Tippe unter „Blockiert“ auf FamilyHub und dann auf „Zulassen“.'],
  // Fragt der Browser selbst nach und es klappt trotzdem nicht, sperrt das Handy den Browser.
  androidSettings: part => ['Öffne die Einstellungen deines Handys, dann „Apps“ und „Chrome“.', `Tippe auf „Berechtigungen“ und erlaube ${part === 'Mikrofon' ? 'Mikrofon und Kamera' : article[part]}. Andere Seiten müssen dich trotzdem einzeln fragen.`, 'Komm hierher zurück und tippe noch einmal auf den Knopf.'],
  // Die eigene Android-App hat ihre eigene Erlaubnis, ohne Chrome.
  androidShell: part => ['Öffne die Einstellungen deines Geräts, dann „Apps“ und „FamilyHub“.', `Tippe auf „Berechtigungen“ und erlaube ${article[part]}.`, 'Komm hierher zurück und versuche es noch einmal.'],
  ios: part => ['Öffne die Einstellungen, dann „Apps“ und „Safari“.', `Tippe auf „${part}“ und wähle „Erlauben“.`, 'Komm hierher zurück und versuche es noch einmal.'],
  desktop: part => ['Klicke links neben der Adresse auf das Symbol.', `Schalte ${article[part]} auf „Zulassen“.`],
};

interface AllowStepsProps {
  part: MediaPart;
  /** Letzter Rat am Computer. */
  last?: string;
  /** Der Browser hat schon selbst gefragt. */
  asked?: boolean;
}

/** Wie man Kamera oder Mikrofon auf genau diesem Gerät wieder erlaubt. */
export function AllowSteps({ part, last, asked = false }: AllowStepsProps) {
  const device = deviceKind();
  const android = isAndroidShell() ? 'androidShell' : asked ? 'androidSettings' : isInstalledApp() ? 'androidApp' : device;
  const kind = device === 'android' ? android : device;
  return <ol>{[...steps[kind](part), ...(kind === 'desktop' && last ? [last] : [])].map(step => <li key={step}>{step}</li>)}</ol>;
}
