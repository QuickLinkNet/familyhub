import { Link } from 'react-router-dom';
import { isKidNavCurrent, kidNavItems } from '../constants/kidNavigation';

/** Untere Leiste für Kinder: Handy vier Punkte, Tablet zusätzlich „Album“. */
export function KidTabBar({ currentPath, zIndex }: { currentPath: string; zIndex: number }) {
  return (
    <nav aria-label="Hauptnavigation unten" className="fh-kid-tabbar" style={{ zIndex }}>
      {kidNavItems.map(item => {
        const current = isKidNavCurrent(item.path, currentPath);
        return (
          <Link key={item.path} to={item.path} className={`${current ? 'is-current' : ''}${item.wideOnly ? ' is-wide-only' : ''}`} aria-current={current ? 'page' : undefined}>
            <span aria-hidden="true">{item.emoji}</span>{item.label}
          </Link>
        );
      })}
    </nav>
  );
}
