import type { ReactNode } from 'react';
import { ConfettiBurst } from '../../../components/atoms/ConfettiBurst';
import { StageDialog } from '../../../components/organisms/StageDialog';

interface TableStageProps {
  onClose: () => void;
  /** Das Essen steht fest, es regnet Konfetti. */
  festive?: boolean;
  children: ReactNode;
}

/** Der Tisch mit der karierten Decke über der ganzen Seite. */
export function TableStage({ onClose, festive = false, children }: TableStageProps) {
  return (
    <StageDialog label="Was essen wir?" className={`fh-table${festive ? ' is-festive' : ''}`} onClose={onClose}>
      {festive && <div className="fh-table-confetti" aria-hidden="true"><ConfettiBurst variant="rain" /><ConfettiBurst variant="rain" /></div>}
      <div className="fh-table-middle">{children}</div>
    </StageDialog>
  );
}
