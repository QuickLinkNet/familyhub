import type { CallState } from '../engine/callCenter.ts';
import type { RecentCall } from '../types/call.ts';

/** „4:05“ */
export const talkTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Was gerade passiert, in einem Satz. Beim Sprechen steht dort die Uhr. */
export function callStatus({ phase, person, hasRung, isNotified, isShaky }: CallState): string {
  const name = person?.name ?? '';
  switch (phase) {
    case 'opening': return 'Gleich geht’s los …';
    case 'ringing': return hasRung ? `Es klingelt bei ${name} …` : isNotified ? `${name} bekommt eine Nachricht …` : `Wir suchen ${name} …`;
    case 'incoming': return 'ruft dich an';
    case 'answering':
    case 'connecting': return 'Verbinde …';
    case 'talking': return isShaky ? 'Kurz weg, wir suchen einen neuen Weg …' : '';
    default: return '';
  }
}

/** Wie der Anruf ausging, dazu ein Rat, wenn einer hilft. */
export function callFarewell({ ending, person, isOutgoing, isLocalOnly }: Pick<CallState, 'ending' | 'person' | 'isOutgoing' | 'isLocalOnly'>): { title: string; note?: string } {
  const name = person?.name ?? '';
  switch (ending?.kind) {
    case 'declined': return { title: `${name} kann gerade nicht.` };
    case 'missed': return isOutgoing ? { title: `${name} geht gerade nicht ran.` } : { title: `${name} hat angerufen.` };
    case 'lost': return { title: 'Die Verbindung ist weg.' };
    case 'unreachable': return { title: 'Die Geräte finden sich nicht.', note: isLocalOnly ? 'Anrufe gehen nur, wenn beide im selben WLAN sind.' : 'Vielleicht ist das Netz gerade zu schwach.' };
    case 'offline': return { title: 'Kein Netz.', note: 'Prüfe kurz das WLAN.' };
    case 'refused': return { title: ending.text };
    default: return { title: 'Tschüss!' };
  }
}

/** Zeile in „Zuletzt“. */
export function recentText({ outcome, isOutgoing, seconds }: Pick<RecentCall, 'outcome' | 'isOutgoing' | 'seconds'>): string {
  if (outcome === 'answered') return `${isOutgoing ? 'Angerufen' : 'Angenommen'} · ${seconds < 60 ? 'unter einer Minute' : `${Math.round(seconds / 60)} Min.`}`;
  if (outcome === 'failed') return 'Verbindung abgebrochen';
  if (outcome === 'declined') return isOutgoing ? 'Hatte keine Zeit' : 'Abgelehnt';
  return isOutgoing ? 'Nicht erreicht' : 'Verpasst';
}
