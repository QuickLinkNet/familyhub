import { CalendarMonthRounded, CardGiftcardRounded, ChecklistRounded, FlagRounded, HomeWorkRounded, LocalMoviesRounded, MenuBookRounded, PushPinRounded, QuizRounded, ShoppingCartRounded, StarRounded, ViewWeekRounded } from '@mui/icons-material';
import { ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '../../features/auth/hooks/useCurrentUser';

const entries = [
  { to: '/calendar?create=1', label: 'Neuer Termin', icon: CalendarMonthRounded },
  { to: '/tasks?create=1', label: 'Neue Aufgabe', icon: ChecklistRounded },
  { to: '/board?seite=aufgaben&create=1', label: 'Karte für die Tafel', icon: StarRounded, adult: true },
  { to: '/board?seite=woche&create=1', label: 'Magnet für die Woche', icon: ViewWeekRounded, adult: true },
  { to: '/household?create=1', label: 'Haushaltsaufgabe', icon: HomeWorkRounded, adult: true },
  { to: '/shopping', label: 'Einkauf öffnen', icon: ShoppingCartRounded },
  { to: '/notes?compose=1', label: 'Zettel anpinnen', icon: PushPinRounded },
  { to: '/school?create=homework', label: 'Hausaufgabe', icon: MenuBookRounded },
  { to: '/school?create=test', label: 'Test', icon: QuizRounded },
  { to: '/goals?create=1', label: 'Familienziel', icon: FlagRounded, adult: true },
  { to: '/rewards?create=1', label: 'Belohnung', icon: CardGiftcardRounded, adult: true },
  { to: '/cinema?create=1', label: 'Film oder Serie', icon: LocalMoviesRounded, adult: true },
];

/** „Neuer Eintrag“ aus der Übersicht und vom Plus in der Tab-Leiste. */
export function QuickCreateMenu({ anchor, onClose }: { anchor: HTMLElement | null; onClose: () => void }) {
  const { isAdult } = useCurrentUser();
  return (
    <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={onClose} aria-label="Neuer Eintrag">
      <Typography variant="overline" sx={{ px: 2, color: 'text.secondary' }}>Schnell hinzufügen</Typography>
      {entries.filter(entry => isAdult || !entry.adult).map(({ to, label, icon: Icon }) => (
        <MenuItem key={to} component={Link} to={to} onClick={onClose}><ListItemIcon><Icon fontSize="small" /></ListItemIcon><ListItemText primary={label} /></MenuItem>
      ))}
    </Menu>
  );
}
