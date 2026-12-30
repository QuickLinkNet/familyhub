import { BedtimeRounded, LightModeRounded } from '@mui/icons-material';
import { Box, IconButton, Typography } from '@mui/material';
import { AvatarStack } from '../../../components/atoms/AvatarStack';
import { SprigAndSun } from '../../../components/atoms/Doodles';
import { formatDay } from '../../../utils/dates';
import type { FamilyMember } from '../../family/types/familyMember';
import type { ScreenWakeLockStatus } from '../../../hooks/useScreenWakeLock';
import type { WallPresentation } from '../types/wallPresentation';
import { WeatherChip } from './WeatherChip';

interface WallHeaderProps {
  now: Date;
  members: FamilyMember[];
  presentation?: WallPresentation;
  wakeLock: { status: ScreenWakeLockStatus; retry: () => Promise<void> };
  onNight: () => void;
}

export function WallHeader({ now, members, presentation, wakeLock, onNight }: WallHeaderProps) {
  return (
    <Box component="header" className="fh-wall-header">
      <time>{now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</time>
      <Box minWidth={0}>
        <Typography component="h1">{formatDay(now, { weekday: 'long', day: 'numeric', month: 'long' })}</Typography>
        <Typography>{presentation?.greeting ?? 'Schön, dass ihr da seid'}</Typography>
      </Box>
      <SprigAndSun />
      <WeatherChip presentation={presentation} />
      <AvatarStack people={members} size={42} max={6} />
      {wakeLock.status === 'blocked' && <IconButton aria-label="Bildschirm wach halten" onClick={() => void wakeLock.retry()}><LightModeRounded /></IconButton>}
      <IconButton aria-label="Nachtuhr anzeigen" onClick={onNight}><BedtimeRounded /></IconButton>
    </Box>
  );
}
