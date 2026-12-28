import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { FamilyHubBrand } from '../../../components/atoms/FamilyHubBrand';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { Stars } from '../../../components/atoms/Stars';
import type { AuthUser } from '../../auth/types/auth';
import { isKidNavCurrent, kidNavItems } from '../constants/kidNavigation';
import { useKidStars } from '../hooks/useKidStars';
import { KidSwitchButton } from './KidSwitchButton';

/** Seitenleiste für Kinder: Profil mit Sternen, fünf große Ziele, unten „Profil wechseln“. */
export function KidNav({ currentPath, user }: { currentPath: string; user: AuthUser }) {
  const stars = useKidStars();
  const name = user.name.trim().split(/\s+/)[0];
  return (
    <Box component="nav" aria-label="Hauptnavigation" className="fh-kid-side">
      <Box className="fh-kid-brand"><FamilyHubBrand /></Box>
      <Box className="fh-kid-me">
        <MemberAvatar name={user.name} color={user.color} />
        <strong>{name}</strong>
        <span className="fh-kid-star-chip"><Stars value={stars.points} /></span>
      </Box>
      <ul className="fh-kid-nav">
        {kidNavItems.map(item => {
          const current = isKidNavCurrent(item.path, currentPath);
          return (
            <li key={item.path}>
              <Link to={item.path} className={current ? 'is-current' : undefined} aria-current={current ? 'page' : undefined}>
                <span aria-hidden="true">{item.emoji}</span>{item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <KidSwitchButton className="fh-kid-swap" name={name}>Nicht {name}? Profil wechseln</KidSwitchButton>
    </Box>
  );
}
