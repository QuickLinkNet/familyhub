import { BedtimeRounded, FavoriteRounded, FullscreenRounded, HomeRounded, LaptopRounded, StarRounded } from '@mui/icons-material';
import { Box, Chip, IconButton, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { FamilyMember } from '../../family/types/familyMember';
import type { ScreenWakeLockStatus } from '../hooks/useScreenWakeLock';
import type { WallPresentation } from '../types/wallPresentation';
import { WallWeatherIcon, weatherLabel } from './WallWeatherIcon';

interface AtelierWallHeaderProps {
  now: Date;
  members: FamilyMember[];
  presentation: WallPresentation;
  wakeLock: { status: ScreenWakeLockStatus; retry: () => Promise<void> };
  onResumeNight?: () => void;
}

const dateFormatter = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const timeFormatter = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });

function roleIcon(role: FamilyMember['role']) {
  if (role === 'ADMIN') return <LaptopRounded fontSize="small" />;
  if (role === 'PARENT') return <FavoriteRounded fontSize="small" />;
  return <StarRounded fontSize="small" />;
}

export function AtelierWallHeader({ now, members, presentation, wakeLock, onResumeNight }: AtelierWallHeaderProps) {
  const enterFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { /* Vollbild ist eine optionale Browser-Funktion. */ }
  };
  const weather = presentation.weatherEnabled ? presentation.weather : null;

  return (
    <Box component="header" className="fh-atelier-wall-header">
      <Stack className="fh-atelier-wall-header-copy" direction="row" alignItems="center" gap={{ xs: 1.5, sm: 2.5 }}>
        <Typography component="time" className="fh-atelier-wall-clock">{timeFormatter.format(now)}</Typography>
        <Box>
          <Typography className="fh-atelier-wall-date">{dateFormatter.format(now)}</Typography>
          <Typography className="fh-atelier-wall-greeting">{presentation.greeting}</Typography>
        </Box>
      </Stack>
      <Box className="fh-atelier-wall-doodle" aria-hidden="true">
        <svg viewBox="0 0 170 50" role="presentation"><path d="M5 38c42-31 80-28 160-25M48 28c6-16 16-21 25-22M78 26c7-15 17-20 27-21M113 25c7-12 17-17 26-18" /></svg>
        <span />
      </Box>
      <Stack className="fh-atelier-wall-actions" direction="row" alignItems="center" gap={1}>
        {weather && <Chip className="fh-atelier-wall-weather" icon={<WallWeatherIcon code={weather.weatherCode} isDay={weather.isDay} fontSize={20} />} label={`${weather.temperature}° · ${weatherLabel(weather.weatherCode)}`} />}
        <Stack className="fh-atelier-wall-avatars" direction="row" aria-label="Aktive Familienmitglieder">
          {members.slice(0, 6).map(member => <MemberAvatar key={member.id} name={member.name} color={member.color} className="fh-atelier-wall-avatar" sx={{ width: 34, height: 34 }} />)}
        </Stack>
        {wakeLock.status === 'blocked' && <IconButton aria-label="Bildschirm aktivieren" onClick={() => void wakeLock.retry()}><FullscreenRounded /></IconButton>}
        <IconButton component={Link} to="/" aria-label="Übersicht öffnen"><HomeRounded /></IconButton>
        {onResumeNight && <IconButton aria-label="Tagesansicht fortsetzen" onClick={onResumeNight}><BedtimeRounded /></IconButton>}
        <IconButton aria-label="Vollbild umschalten" onClick={() => void enterFullscreen()}><FullscreenRounded /></IconButton>
      </Stack>
      {members.length === 0 && <Typography className="fh-atelier-wall-empty-members">Noch keine Familienprofile eingerichtet.</Typography>}
      {members.length > 0 && <Stack className="fh-atelier-wall-role-legend" direction="row" gap={1} aria-label="Rollenlegende">{members.slice(0, 3).map(member => <span key={member.id}>{roleIcon(member.role)}</span>)}</Stack>}
    </Box>
  );
}
