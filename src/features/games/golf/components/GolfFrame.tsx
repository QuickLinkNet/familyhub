import type { ReactNode } from 'react';
import { PageHeading } from '../../../../components/molecules/PageHeading';
import { leaveGameState } from '../../utils/gameExit';

/** Seite rund um die Bahn: Lobby, Figurenwahl und Warteraum. Hier läuft noch nichts, deshalb geht es ohne Rückfrage hinaus. */
export function GolfFrame({ children }: { children: ReactNode }) {
  return (
    <div className="fh-lobby">
      <PageHeading back={{ to: '/games', label: 'Spiele', state: leaveGameState }} eyebrow="FamilyHub · Bahn 3, Mühlenbucht" eyebrowMobile="Bahn 3, Mühlenbucht" title="Windinsel" accent="Golf" />
      {children}
    </div>
  );
}
