import { deviceKind, type DeviceKind } from '../../utils/device';

type Part = 'Kamera' | 'Mikrofon';

const article: Record<Part, string> = { Kamera: 'die Kamera', Mikrofon: 'das Mikrofon' };
const steps: Record<DeviceKind, (part: Part) => string[]> = {
  android: part => ['Tippe links neben der Adresse auf das Symbol.', `Öffne „Berechtigungen“ und erlaube ${article[part]}.`, 'In der App: Symbol lange drücken, „App-Info“, „Berechtigungen“.'],
  ios: part => ['Öffne die Einstellungen, dann „Apps“ und „Safari“.', `Tippe auf „${part}“ und wähle „Erlauben“.`, 'Komm hierher zurück und versuche es noch einmal.'],
  desktop: part => ['Klicke links neben der Adresse auf das Symbol.', `Schalte ${article[part]} auf „Zulassen“.`],
};

/** Wie man Kamera oder Mikrofon auf genau diesem Gerät wieder erlaubt. `last` steht am Computer als letzter Rat. */
export function AllowSteps({ part, last }: { part: Part; last?: string }) {
  const kind = deviceKind();
  return <ol>{[...steps[kind](part), ...(kind === 'desktop' && last ? [last] : [])].map(step => <li key={step}>{step}</li>)}</ol>;
}
