import { CalendarMonthRounded, CardGiftcardRounded, CheckCircleRounded, FactCheckRounded, LocalMoviesRounded, RestaurantRounded, SchoolRounded, WbTwilightRounded } from '@mui/icons-material';
import type { ReminderType } from '../types/reminder';

export function ReminderTypeIcon({ type }: { type: ReminderType }) {
  if (type === 'EVENT') return <CalendarMonthRounded />;
  if (type === 'SCHOOL') return <SchoolRounded />;
  if (type === 'ROUTINE') return <WbTwilightRounded />;
  if (type === 'VERIFICATION') return <FactCheckRounded />;
  if (type === 'WISH') return <CardGiftcardRounded />;
  if (type === 'CINEMA') return <LocalMoviesRounded />;
  if (type === 'MEAL_POLL') return <RestaurantRounded />;
  return <CheckCircleRounded />;
}
