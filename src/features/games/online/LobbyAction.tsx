import { PlayArrowRounded } from '@mui/icons-material';
import type { ReactNode } from 'react';

/** Eine Möglichkeit in der Lobby: Symbol, Titel, ein kurzer Satz. */
export function LobbyAction({ icon, title, hint, disabled = false, onClick }: { icon: ReactNode; title: string; hint: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" className="fh-lobby-action" disabled={disabled} onClick={onClick}>
      <span className="fh-lobby-icon" aria-hidden="true">{icon}</span>
      <span><strong>{title}</strong><small>{hint}</small></span>
      <PlayArrowRounded aria-hidden="true" />
    </button>
  );
}
