import { ChevronLeftRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';

/** Am Handy zurück von einer geöffneten Ansicht zur Liste. */
export const BackLink = ({ to, state, children }: { to: string; state?: unknown; children: string }) => <Link className="fh-back-link" to={to} state={state}><ChevronLeftRounded aria-hidden="true" />{children}</Link>;
