import type { SvgIconComponent } from '@mui/icons-material';
import type { LampState } from '../types/field';

/** Leuchte mit Symbol. Die Farbe ist nie der einzige Hinweis, der Text steht immer daneben. */
export const StatusLamp = ({ state, icon: Icon }: { state: LampState; icon: SvgIconComponent }) => <span className={`fh-lamp is-${state}`} aria-hidden="true"><Icon /></span>;
