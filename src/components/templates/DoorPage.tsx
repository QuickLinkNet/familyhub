import { useEffect, type ReactNode } from 'react';
import { useMediaQuery } from '@mui/material';
import { AppearanceScope } from '../../app/providers/AppearanceProvider';
import { FamilyHubBrand } from '../atoms/FamilyHubBrand';
import { OpenSourceNotice } from '../atoms/OpenSourceNotice';
import { HillScene } from '../organisms/HillScene';

interface DoorPageProps {
  children: ReactNode;
  className?: string;
  /** Hell oder dunkel folgt dem Gerät, weil hier noch niemand etwas eingestellt hat. */
  guest?: boolean;
  /** Geteilte Seiten gehören in keine Suchmaschine. */
  noIndex?: boolean;
}

function useNoIndex(active: boolean) {
  useEffect(() => {
    if (!active) return undefined;
    const tag = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex, nofollow' });
    document.head.append(tag);
    return () => tag.remove();
  }, [active]);
}

/** Für Gäste und neue Geräte: hell oder dunkel wie das Gerät. */
export function GuestScope({ children }: { children: ReactNode }) {
  const darkDevice = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  return <AppearanceScope scheme={darkDevice ? 'dark' : 'light'}>{children}</AppearanceScope>;
}

/** Seite ohne Navigation vor der Landschaft: Einrichtung, Schlüssel, Post, geteilte Alben, Warten. */
export function DoorPage({ children, className, guest = false, noIndex = false }: DoorPageProps) {
  useNoIndex(noIndex);
  const page = (
    <div className={`fh-door${className ? ` ${className}` : ''}`}>
      <HillScene />
      {children}
    </div>
  );
  return guest ? <GuestScope>{page}</GuestScope> : page;
}

/** Eine Glaskarte in der Mitte, oben das Logo, unten der Lizenzhinweis. */
export function DoorCard({ children, ...page }: DoorPageProps) {
  return (
    <DoorPage {...page}>
      <section className="fh-door-card is-letter">
        <FamilyHubBrand markSize={48} />
        {children}
        <OpenSourceNotice />
      </section>
    </DoorPage>
  );
}
