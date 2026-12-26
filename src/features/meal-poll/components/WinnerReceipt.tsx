import { CheckRounded, EventOutlined, ShoppingCartOutlined, WarningAmberRounded } from '@mui/icons-material';
import { formatDay } from '../../../utils/dates';
import { mealMeta } from '../../meals/constants/meals';
import type { MealPoll } from '../types/poll';
import { leftOutLine } from '../utils/texts';

/** Der Zettel daneben: Was FamilyHub schon erledigt hat. */
export function WinnerReceipt({ poll }: { poll: MealPoll }) {
  const day = `${formatDay(poll.date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${mealMeta[poll.mealType].label}`;
  const left = leftOutLine(poll.leftOut);
  return (
    <ul className="fh-receipt">
      <li><EventOutlined /><span><b>{poll.planned ? 'Steht im Essensplan' : 'Der Platz ist schon belegt'}</b><small>{day}</small></span><i className={poll.planned ? 'is-done' : 'is-open'}>{poll.planned ? <CheckRounded /> : <WarningAmberRounded />}</i></li>
      {poll.listId && (poll.addedCount > 0 || left) && (
        <li><ShoppingCartOutlined /><span><b>{poll.addedCount === 0 ? 'Ihr habt schon alles da' : poll.addedCount === 1 ? '1 Zutat im Einkauf' : `${poll.addedCount} Zutaten im Einkauf`}</b>{left && <small>{left}</small>}</span><i className="is-done"><CheckRounded /></i></li>
      )}
    </ul>
  );
}
