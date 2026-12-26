import { createContext, useContext } from 'react';
import type { RunAction } from '../../../hooks/useActionFeedback';
import type { CinemaMember, CinemaOverview, CinemaTitle } from '../types/cinema';

export type DuoSide = 'one' | 'two';

/** Dialoge, die von der Merkliste und von der Detailseite aus aufgehen. */
export type CinemaJob = { kind: 'add' } | { kind: 'reveal' | 'rate' | 'wish' | 'plan'; titleId: string };

export interface CinemaRoom {
  overview: CinemaOverview;
  /** Ohne Titel, die gerade mit Rückgängig-Frist entfernt werden. */
  titles: CinemaTitle[];
  members: CinemaMember[];
  me: CinemaMember;
  /** Fehlt, wenn nur eine erwachsene Person da ist. */
  partner?: CinemaMember;
  run: RunAction;
  open: (job: CinemaJob) => void;
  close: () => void;
  removeTitle: (title: CinemaTitle) => void;
  lightsOff: boolean;
  /** Fehlt, wenn die Darstellung ohnehin dunkel ist. */
  toggleLights?: () => void;
}

export const CinemaContext = createContext<CinemaRoom | null>(null);

/** Wer im Heimkino sitzt und was auf der Liste steht. Die eigene Person ist überall „one“ und steht links. */
export function useCinemaRoom() {
  const room = useContext(CinemaContext);
  if (!room) throw new Error('useCinemaRoom muss innerhalb von CinemaLayout verwendet werden.');
  return {
    ...room,
    memberOf: (id: string) => room.members.find(member => member.id === id),
    sideOf: (id: string): DuoSide => (id === room.me.id ? 'one' : 'two'),
  };
}
