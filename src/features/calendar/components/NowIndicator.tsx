import { Box, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { isSameDay, timeFormatter } from '../utils/calendarDates';

interface NowIndicatorProps {
  day: Date;
  startHour?: number;
  endHour?: number;
}

/** Shared current-time marker for grid views. */
export function NowIndicator({ day, startHour = 7, endHour = 22 }: NowIndicatorProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!isSameDay(day, now)) return null;
  const minutes = now.getHours() * 60 + now.getMinutes();
  const start = startHour * 60;
  const end = endHour * 60;
  if (minutes < start || minutes > end) return null;
  const top = `${((minutes - start) / (end - start)) * 100}%`;

  return (
    <Box className="fh-calendar-now" sx={{ top }} aria-hidden="true">
      <Typography className="fh-calendar-now-label">Jetzt {timeFormatter.format(now)}</Typography>
    </Box>
  );
}
