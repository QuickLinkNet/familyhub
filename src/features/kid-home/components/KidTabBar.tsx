import { useState } from 'react';
import { MoreHorizRounded } from '@mui/icons-material';
import { useMediaQuery, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import { MoreAreasMenu } from '../../../components/molecules/MoreAreasMenu';
import { useElementSize } from '../../../hooks/useElementSize';
import { isKidNavCurrent, splitKidTabs } from '../constants/kidNavigation';

/** Untere Leiste für Kinder. Sie zeigt so viele Ziele, wie bequem nebeneinander passen, der Rest steht unter „Mehr“. */
export function KidTabBar({ currentPath, zIndex }: { currentPath: string; zIndex: number }) {
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'), { noSsr: true });
  const { ref, width } = useElementSize<HTMLElement>();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const { tabs, more } = splitKidTabs(width, phone);
  const isActive = (path: string) => isKidNavCurrent(path, currentPath);
  const inMore = more.some(item => isActive(item.path));
  return (
    <nav ref={ref} aria-label="Hauptnavigation unten" className="fh-kid-tabbar" style={{ zIndex }}>
      {tabs.map(({ path, label, emoji }) => (
        <Link key={path} to={path} className={isActive(path) ? 'is-current' : undefined} aria-current={isActive(path) ? 'page' : undefined}>
          <span aria-hidden="true">{emoji}</span>{label}
        </Link>
      ))}
      {more.length > 0 && <>
        <button type="button" className={inMore ? 'is-current' : undefined} aria-haspopup="menu" aria-expanded={anchor ? 'true' : undefined} onClick={event => setAnchor(event.currentTarget)}>
          <span aria-hidden="true"><MoreHorizRounded /></span>Mehr
        </button>
        <MoreAreasMenu className="fh-kid-more" anchor={anchor} isActive={isActive} onClose={() => setAnchor(null)} items={more.map(({ path, label, emoji }) => ({ path, label, icon: <span aria-hidden="true">{emoji}</span> }))} />
      </>}
    </nav>
  );
}
