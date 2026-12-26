import { ConfirmationNumberOutlined } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { Link } from 'react-router-dom';
import { useReminders } from '../../reminders/hooks/useReminders';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { waitingFor } from '../utils/ranking';
import { cinemaTodos, type TodoKind } from '../utils/todos';
import { MiniPoster } from './MiniPoster';

const calls: Record<TodoKind, string> = { reveal: 'Beide Noten stehen: aufdecken!', rate: 'Wie war’s? Deine Note fehlt', wish: 'Wie dringend ist dir das?' };
const visibleTodos = 6;

/** Was gerade auf euch wartet: Kinoabend, Aufdecken, Noten und neue Titel. Ohne Offenes bleibt die Zeile weg. */
export function TodoStrip({ wishes }: { wishes: CinemaTitle[] }) {
  const { titles, me, partner, open } = useCinemaRoom();
  const invited = useReminders().data?.items.some(item => item.type === 'CINEMA' && item.action.href === '/cinema/night');
  const todos = cinemaTodos(titles, me.id);
  const waiting = partner ? waitingFor(wishes, partner.id) : [];
  if (!invited && todos.length === 0 && waiting.length === 0) return null;
  return (
    <div className="fh-cinema-todos">
      <ul aria-label="Wartet auf dich">
        {invited && partner && <li><ButtonBase component={Link} to="/cinema/night" className="fh-cinema-todo is-night"><ConfirmationNumberOutlined /><span><b>Kinoabend?</b><small>{partner.name} sucht schon aus. Mach mit!</small></span></ButtonBase></li>}
        {todos.slice(0, visibleTodos).map(({ kind, title }) => (
          <li key={kind + title.id}><ButtonBase className="fh-cinema-todo" onClick={() => open({ kind, titleId: title.id })}><MiniPoster title={title} /><span><b>{title.title}</b><small>{calls[kind]}</small></span></ButtonBase></li>
        ))}
        {todos.length > visibleTodos && <li className="fh-cinema-more">und {todos.length - visibleTodos} weitere</li>}
      </ul>
      {partner && waiting.length > 0 && <p>Wartet auf {partner.name}: {waiting.slice(0, 3).map(title => title.title).join(', ')}{waiting.length > 3 && ` und ${waiting.length - 3} weitere`}</p>}
    </div>
  );
}
