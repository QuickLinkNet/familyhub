import { useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { phoneTabs, tabletTabs, visibleNavigation } from '../../app/navigation';
import { useCurrentUser } from '../../features/auth/hooks/useCurrentUser';
import { TabBar } from '../molecules/TabBar';
import { QuickCreateMenu } from './QuickCreateMenu';

interface AppBottomNavigationProps {
  currentPath: string;
  zIndex: number;
}

/** Auf diesen Seiten legt das Plus direkt an, sonst öffnet es „Schnell hinzufügen“. */
function directCreatePath(currentPath: string): string | undefined {
  if (currentPath === '/cinema' || currentPath.startsWith('/cinema/')) return '/cinema?create=1';
  return { '/notes': '/notes?compose=1', '/board': '/board?create=1' }[currentPath];
}

/** Handy- und Tablet-Leiste. Welche zu sehen ist, entscheidet `atelier.css`. */
export function AppBottomNavigation({ currentPath, zIndex }: AppBottomNavigationProps) {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const [createAnchor, setCreateAnchor] = useState<HTMLElement | null>(null);
  const items = visibleNavigation(user?.role);
  const handleCreateClick = (event: MouseEvent<HTMLButtonElement>) => {
    const direct = directCreatePath(currentPath);
    if (direct) navigate(direct);
    else setCreateAnchor(event.currentTarget);
  };

  return (
    <>
      <TabBar label="Mobile Hauptnavigation" currentPath={currentPath} zIndex={zIndex} tabs={phoneTabs} items={items} create={{ expanded: Boolean(createAnchor), onClick: handleCreateClick }} />
      <TabBar label="Tablet Hauptnavigation" className="fh-atelier-tabbar-tablet" currentPath={currentPath} zIndex={zIndex} tabs={tabletTabs} items={items} />
      <QuickCreateMenu anchor={createAnchor} onClose={() => setCreateAnchor(null)} />
    </>
  );
}
