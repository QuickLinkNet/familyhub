import { CalendarMonthRounded, ChevronLeftRounded, ChevronRightRounded, RestaurantRounded } from '@mui/icons-material';
import { Button, IconButton, MenuItem, MenuList, Popover, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MagnetIcon } from '../../../components/atoms/MagnetIcon';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { addDays } from '../utils/mealDates';

interface MealWeekHeaderProps {
  start: Date;
  canManage: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onCatch: () => void;
}

const dateFormat = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' });

function isoWeek(date: Date) {
  const copy = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = copy.getUTCDay() || 7;
  copy.setUTCDate(copy.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(copy.getUTCFullYear(), 0, 1));
  return Math.ceil(((copy.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function MealWeekHeader({ start, canManage, onPrevious, onNext, onToday, onCatch }: MealWeekHeaderProps) {
  const range = `${dateFormat.format(start)} – ${dateFormat.format(addDays(start, 6))}`;
  const [calendarAnchor, setCalendarAnchor] = useState<HTMLElement | null>(null);
  const closeCalendar = () => setCalendarAnchor(null);

  return (
    <PageHeading
      eyebrow={`Essensplan · Woche ${isoWeek(start)} · ${range}`}
      eyebrowMobile={range}
      title="Was kommt diese Woche"
      accent="auf den Tisch?"
      titleMobile="Was gibt’s"
      accentMobile="heute?"
      toolbar={<>
        <Stack className="fh-meals-week-pill" direction="row" alignItems="center">
          <IconButton aria-label="Vorherige Woche" onClick={onPrevious}><ChevronLeftRounded /></IconButton>
          <Typography component="span">{range}</Typography>
          <IconButton aria-label="Nächste Woche" onClick={onNext}><ChevronRightRounded /></IconButton>
        </Stack>
        <Button className="fh-meals-today-button" startIcon={<CalendarMonthRounded />} onClick={onToday}>Heute</Button>
        {canManage && (
          <div className="fh-meals-new">
            <Button startIcon={<MagnetIcon />} onClick={onCatch}>Rezept fangen</Button>
            <Button variant="contained" startIcon={<RestaurantRounded />} component={Link} to="/meals/vote">Was essen wir?</Button>
          </div>
        )}
      </>}
      actions={<>
        <IconButton className="fh-meals-mobile-calendar" aria-label="Woche auswählen" onClick={event => setCalendarAnchor(event.currentTarget)}><CalendarMonthRounded /></IconButton>
        <Popover open={Boolean(calendarAnchor)} anchorEl={calendarAnchor} onClose={closeCalendar} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
          <MenuList aria-label="Woche auswählen">
            <MenuItem onClick={() => { onPrevious(); closeCalendar(); }}>Vorherige Woche</MenuItem>
            <MenuItem onClick={() => { onToday(); closeCalendar(); }}>Aktuelle Woche</MenuItem>
            <MenuItem onClick={() => { onNext(); closeCalendar(); }}>Nächste Woche</MenuItem>
          </MenuList>
        </Popover>
      </>}
    />
  );
}
