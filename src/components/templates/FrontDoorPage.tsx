import type { ReactNode } from 'react';
import { DoorTitle } from '../atoms/DoorTitle';
import type { DoorSignKind } from '../atoms/DoorSign';
import { OpenSourceNotice } from '../atoms/OpenSourceNotice';
import { FrontDoor } from '../organisms/FrontDoor';

interface FrontDoorPageProps {
  title: string;
  /** Handschriftlicher Teil des Titels. */
  accent: string;
  sign: DoorSignKind;
  label: string;
  busy?: boolean;
  error?: string | null;
  onTouch: () => void;
  /** Der leise Weg daran vorbei, unten auf dem Boden. */
  children?: ReactNode;
}

/** Bildschirmfüllende Haustür fürs Handy: Titel, Tür, darunter höchstens ein leiser Knopf. */
export function FrontDoorPage({ title, accent, sign, label, busy, error, onTouch, children }: FrontDoorPageProps) {
  return (
    <section className="fh-frontdoor">
      <FrontDoor sign={sign} label={label} busy={busy} onTouch={onTouch} />
      <DoorTitle accent={accent}>{title}</DoorTitle>
      <footer className="fh-fd-foot">
        <p role="alert">{error}</p>
        {children}
        <OpenSourceNotice short />
      </footer>
    </section>
  );
}
