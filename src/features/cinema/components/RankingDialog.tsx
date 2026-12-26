import type { ReactNode } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { DuoScope } from './DuoScope';

/** „Alle ansehen“: die vollständige Rangliste über Platz 10 hinaus. */
export function RankingDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <ResponsiveDialog open eyebrow="Heimkino" title={title} onClose={onClose}>
      <DuoScope className="fh-rank-list is-plain"><ol>{children}</ol></DuoScope>
    </ResponsiveDialog>
  );
}
