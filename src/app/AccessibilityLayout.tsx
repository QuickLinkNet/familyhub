import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Outlet, useLocation } from 'react-router-dom';
import { SkipLink } from '../components/atoms/SkipLink';
import { MusicWatch } from '../features/music/components/MusicWatch';
import { useCurrentUser } from '../features/auth/hooks/useCurrentUser';
import { navigationItems } from './navigation';

const standaloneTitles: Record<string, string> = {
  '/setup': 'FamilyHub einrichten',
  '/login': 'Anmelden',
  '/join': 'Gerät verbinden',
  '/start': 'Eigenes Symbol',
  '/wall/board': 'Tafel'
};

export function routeTitle(address: string, isKid = false) {
  // Der Server hängt an Adressen mit gleichnamigem Ordner einen Schrägstrich, etwa „/games/sternhafen/“.
  const pathname = address.replace(/(.)\/+$/, '$1');
  if (pathname === '/' && isKid) return 'Mein Tag';
  if (pathname === '/wall') return 'Wandmodus';
  if (pathname === '/games/safari' || pathname === '/games/safari-demo') return 'Zahlen-Safari';
  if (pathname === '/games/quiz' || pathname === '/games/quiz-demo') return 'Rücksitz-Quiz';
  if (pathname === '/games/sternhafen' || pathname === '/games/sternhafen-demo') return 'Sternhafen';
  if (pathname === '/games/zahlenfunken' || pathname === '/games/zahlenfunken-demo') return 'Zahlenfunken';
  if (pathname === '/games/wolkenwerft' || pathname === '/games/wolkenwerft-demo') return 'Wolkenwerft';
  if (pathname === '/games/golf' || pathname === '/games/golf-demo') return 'Windinsel Golf';
  if (pathname === '/games/memory' || pathname === '/games/memory-demo' || pathname.endsWith('/play/memory')) return 'Tier-Memory';
  if (pathname.endsWith('/play/balloons')) return 'Ballon-Spaß';
  if (pathname === '/games/library-demo') return 'Spiele';
  if (pathname.startsWith('/games/play/') || pathname.startsWith('/games/safari-demo/play/')) return 'Spiele';
  if (pathname === '/memories/links') return 'Geteilte Links';
  if (pathname.startsWith('/memories/')) return 'Album';
  if (pathname === '/meals/vote') return 'Was essen wir?';
  if (pathname === '/cinema/night') return 'Kinoabend';
  if (pathname === '/help/startklar') return 'Startklar';
  if (pathname.startsWith('/cinema/')) return 'Heimkino';
  return standaloneTitles[pathname]
    ?? navigationItems.find(item => item.path === pathname)?.label
    ?? 'Seite nicht gefunden';
}

export function AccessibilityLayout() {
  const location = useLocation();
  const previousPath = useRef(location.pathname);
  const [announcement, setAnnouncement] = useState('');
  const isKid = useCurrentUser().user?.role === 'CHILD';

  useEffect(() => {
    const title = routeTitle(location.pathname, isKid);
    document.title = `${title} · FamilyHub`;

    if (previousPath.current !== location.pathname) {
      previousPath.current = location.pathname;
      setAnnouncement(`${title} geöffnet`);
      window.requestAnimationFrame(() => {
        document.getElementById('main-content')?.focus({ preventScroll: true });
      });
    }
  }, [isKid, location.pathname]);

  return (
    <>
      <SkipLink />
      <MusicWatch />
      <Box component="span" aria-live="polite" aria-atomic="true" sx={visuallyHidden}>
        {announcement}
      </Box>
      <Outlet />
    </>
  );
}
