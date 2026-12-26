import { CloseRounded } from '@mui/icons-material';
import { Dialog, IconButton } from '@mui/material';
import type { ReactNode } from 'react';
import { ConfettiBurst } from '../../../components/atoms/ConfettiBurst';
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
    <Dialog open fullScreen onClose={onClose} aria-label={label} PaperProps={{ className: `fh-stage${open ? ' is-open' : ''}` }}>
      <div className="fh-stage-set" aria-hidden="true"><i className="is-left" /><i className="is-right" /><i className="is-top" />{open && <><i className="is-spot" /><ConfettiBurst variant="rain" /></>}</div>
      <IconButton className="fh-stage-close" aria-label="Schließen" onClick={onClose}><CloseRounded /></IconButton>
      <DuoScope className="fh-stage-middle">{children}</DuoScope>
    </Dialog>
  );
}
