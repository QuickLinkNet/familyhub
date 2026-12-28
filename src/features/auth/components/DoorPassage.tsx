import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Portal, useMediaQuery } from '@mui/material';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { FrontDoor } from '../../../components/organisms/FrontDoor';
import { firstName } from '../../../utils/callName';

interface DoorPassageValue {
  /** Solange gehalten, bleibt die Haustür stehen, obwohl schon jemand angemeldet ist. */
  held: boolean;
  hold: () => void;
  release: () => void;
  /** Tür auf und hindurch. Darunter lädt schon die Übersicht. */
  pass: (name: string) => void;
}

const passageMs = 1640;
/** So lange schwingt die Tür allein. Erst dann lädt die Übersicht darunter, sonst ruckelt der Anfang. */
const headStartMs = 160;
const DoorPassageContext = createContext<DoorPassageValue | null>(null);

export function DoorPassageProvider({ children }: { children: ReactNode }) {
  const [held, setHeld] = useState(false);
  const [guest, setGuest] = useState<string | null>(null);
  const still = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });
  const hold = useCallback(() => setHeld(true), []);
  const release = useCallback(() => setHeld(false), []);
  const pass = useCallback((name: string) => {
    if (still) setHeld(false);
    else setGuest(name);
  }, [still]);
  const value = useMemo(() => ({ held, hold, release, pass }), [held, hold, release, pass]);

  useEffect(() => {
    if (guest === null) return undefined;
    const enter = window.setTimeout(() => setHeld(false), headStartMs);
    const leave = window.setTimeout(() => setGuest(null), passageMs);
    return () => { window.clearTimeout(enter); window.clearTimeout(leave); };
  }, [guest]);

  return (
    <DoorPassageContext.Provider value={value}>
      {children}
      {guest !== null && (
        <Portal>
          <div className="fh-frontdoor is-passing" role="status">
            <FrontDoor sign="finger" label="" />
            <DoorTitle accent={`${firstName(guest)}!`}>Hallo,</DoorTitle>
            <i className="fh-fd-veil" />
          </div>
        </Portal>
      )}
    </DoorPassageContext.Provider>
  );
}

export function useDoorPassage() {
  const value = useContext(DoorPassageContext);
  if (!value) throw new Error('useDoorPassage braucht den DoorPassageProvider.');
  return value;
}
