import { ChevronRightRounded, RestaurantRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { Link } from 'react-router-dom';
import { useReminders } from '../../reminders/hooks/useReminders';

/** Kariertes Band, solange die eigenen Stimmen fehlen. */
export function PollInvite() {
  const invited = useReminders().data?.items.some(item => item.type === 'MEAL_POLL');
  if (!invited) return null;
  return (
    <ButtonBase component={Link} to="/meals/vote" className="fh-poll-invite">
      <i aria-hidden="true"><RestaurantRounded /></i>
      <span><b>Was essen wir?</b><small>Wisch mit und such aus!</small></span>
      <ChevronRightRounded />
    </ButtonBase>
  );
}
