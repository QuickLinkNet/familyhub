import { BedtimeRounded, HomeRounded, WbTwilightRounded } from '@mui/icons-material';
import { Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { formatDay } from '../../../utils/dates';
import { IdleWallReturnButton } from './IdleWallReturnButton';

interface WallNightModeProps {
  now: Date;
  /** Beginn der Tagesansicht. Fehlt, wenn die Nachtuhr von Hand eingeschaltet wurde. */
  activeFrom?: string;
  showReturn: boolean;
  onShowDay: () => void;
}

const drifts = ['-3vw, -2vh', '3vw, -1vh', '2vw, 3vh', '-2vw, 2vh'];

/** Dunkle Uhr für die Nacht. Wandert alle 15 Minuten ein Stück, damit sich nichts einbrennt. */
export function WallNightMode({ now, activeFrom, showReturn, onShowDay }: WallNightModeProps) {
  return (
    <Box className="fh-night-clock">
      <Box sx={{ transform: `translate(${drifts[Math.floor(now.getMinutes() / 15) % drifts.length]})` }}>
        <span className="fh-night-label"><BedtimeRounded /> Nachtmodus</span>
        <time>{now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</time>
        <Typography className="fh-night-date">{formatDay(now, { weekday: 'long', day: 'numeric', month: 'long' })}</Typography>
        {activeFrom && <Typography><WbTwilightRounded /> Tagesansicht ab {activeFrom} Uhr</Typography>}
        <div>
          <Button component={Link} to="/" startIcon={<HomeRounded />}>Übersicht</Button>
          <Button variant="outlined" startIcon={<WbTwilightRounded />} onClick={onShowDay}>{activeFrom ? 'Tagesansicht für 30 Minuten' : 'Tagesansicht'}</Button>
        </div>
      </Box>
      {showReturn && <IdleWallReturnButton />}
    </Box>
  );
}
