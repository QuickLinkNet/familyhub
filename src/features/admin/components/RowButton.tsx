import { IconButton, Tooltip } from '@mui/material';
import type { ReactNode } from 'react';

interface RowButtonProps {
  label: string;
  /** Kurzer Text beim Überfahren, sonst das ganze Label. */
  hint?: string;
  busy?: boolean;
  href?: string;
  onClick?: () => void;
  children: ReactNode;
}

/** Symbolknopf am Ende einer Zeile. */
export function RowButton({ label, hint = label, busy = false, href, onClick, children }: RowButtonProps) {
  return (
    <Tooltip title={hint}>
      <span><IconButton className={`fh-row-button${busy ? ' is-busy' : ''}`} aria-label={label} aria-busy={busy || undefined} disabled={busy} {...(href ? { component: 'a' as const, href, download: true } : { onClick })}>{children}</IconButton></span>
    </Tooltip>
  );
}
