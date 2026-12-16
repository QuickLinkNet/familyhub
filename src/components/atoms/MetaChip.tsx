import type { ReactNode } from 'react';

interface MetaChipProps {
  icon?: ReactNode;
  tone?: 'overdue' | 'important' | 'stars' | 'waiting';
  children: ReactNode;
}

/** Kleine Zusatzinfo in einer Zeile: Wiederholung, Überfällig, Sterne … */
export function MetaChip({ icon, tone, children }: MetaChipProps) {
  return <span className={`fh-meta-chip${tone ? ` is-${tone}` : ''}`}>{icon} {children}</span>;
}
