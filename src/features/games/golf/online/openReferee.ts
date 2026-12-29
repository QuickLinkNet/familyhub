import { errorMessage } from '../../../../utils/errorMessage';
import { isOffline, onlineApi, type Room } from '../../online/onlineApi';
import type { EmoteId } from '../model/emotes';
import type { Player } from '../play/referee';
import { OnlineReferee, type Report } from './onlineReferee';
import type { GolfView } from './types';

/** Ohne Netz: einen Schlag so oft neu senden, dann gilt wieder der Stand vom Server. */
const RETRIES = 40, RETRY_MS = 1500;

/** Immer die neuesten Wege zur Seite, das Objekt selbst bleibt über die ganze Runde dasselbe. */
export interface RoundLinks { apply: (room: Room<GolfView>) => void; warn: (text: string) => void }

/** Schiedsrichter für eine Online-Runde. Eigene Schläge gehen an den Server, ein Netzausfall kostet keinen Schlag. */
export function openReferee(code: string, view: GolfView, players: Player[], links: RoundLinks): OnlineReferee {
  const send = (report: Report, tries = 0): void => {
    onlineApi.move<GolfView>(code, report).then(room => links.apply(room), async (error: unknown) => {
      if (isOffline(error) && tries < RETRIES) return void window.setTimeout(() => send(report, tries + 1), RETRY_MS);
      // Abgelehnt oder schon gezählt: frischen Stand holen und dort weitermachen
      const fresh = await onlineApi.get<GolfView>(code).catch(() => null);
      if (fresh) links.apply(fresh);
      if (!fresh?.game || fresh.game.moves < report.n) links.warn(errorMessage(error, 'Der Schlag kam nicht an. Versuch es noch einmal.'));
      referee.reject(fresh?.game ?? undefined);
    });
  };
  // Ein Gruß, der verloren geht, ist nicht schlimm: kein zweiter Versuch, keine Meldung
  const greet = (emote: EmoteId) => void onlineApi.move<GolfView>(code, { type: 'emote', emote }).then(links.apply, () => undefined);
  const referee = new OnlineReferee(view, players, send, greet);
  return referee;
}
