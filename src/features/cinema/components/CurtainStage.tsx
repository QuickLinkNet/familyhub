import type { ReactNode } from 'react';
import { ConfettiBurst } from '../../../components/atoms/ConfettiBurst';
import { StageDialog } from '../../../components/organisms/StageDialog';
import { DuoScope } from './DuoScope';

interface CurtainStageProps {
  label: string;
  onClose: () => void;
  /** Der Vorhang ist offen und es regnet Konfetti. */
  open?: boolean;
  children: ReactNode;
}

/** Der Kinosaal über der ganzen Seite: Vorhang, Scheinwerfer und in der Mitte der Moment. */
export function CurtainStage({ label, onClose, open = false, children }: CurtainStageProps) {
  return (
    <StageDialog label={label} onClose={onClose} className={`fh-stage${open ? ' is-open' : ''}`}>
      <div className="fh-stage-set" aria-hidden="true"><i className="is-left" /><i className="is-right" /><i className="is-top" />{open && <><i className="is-spot" /><ConfettiBurst variant="rain" /></>}</div>
      <DuoScope className="fh-stage-middle">{children}</DuoScope>
    </StageDialog>
  );
}
