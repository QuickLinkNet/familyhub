import { useMediaQuery, useTheme } from '@mui/material';
import { ReminderCenter } from '../../features/reminders/components/ReminderCenter';
import type { HeadActionsProps } from '../molecules/headActionsSlot';
import { ProfileMenu } from './ProfileMenu';

/** Glocke und drei Punkte, auf jeder Seite ganz rechts. Am Desktop steht das Profil in der Seitenleiste. */
export function HeadActions({ menuActions }: HeadActionsProps) {
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'));
  return <><ReminderCenter /><ProfileMenu className="fh-not-desktop" pageActions={phone ? menuActions : undefined} /></>;
}
