import { ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';

interface CallKeyProps {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  tone?: 'answer' | 'leave';
  /** Für Schalter: gerade aus. */
  off?: boolean;
}

/** Runde Taste mit Beschriftung darunter. */
export function CallKey({ icon, label, onClick, tone, off }: CallKeyProps) {
  return (
    <ButtonBase className={`fh-call-key${tone ? ` is-${tone}` : ''}${off ? ' is-off' : ''}`} aria-pressed={off === undefined ? undefined : !off} onClick={onClick}>
      <span aria-hidden="true">{icon}</span>{label}
    </ButtonBase>
  );
}
