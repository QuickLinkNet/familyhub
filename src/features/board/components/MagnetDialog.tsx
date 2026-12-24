import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import type { BoardKid, MagnetShape } from '../types/board';
import { Magnet } from './Magnet';
import { MagnetPicker } from './MagnetPicker';

interface MagnetDialogProps { kid: BoardKid; kids: BoardKid[]; onChange: (shape: MagnetShape) => void; onClose: () => void }

/** Magnetform eines Kindes wechseln, wo kein Platz für die Auswahl neben der Tafel ist. */
export function MagnetDialog({ kid, kids, onChange, onClose }: MagnetDialogProps) {
  return (
    <ResponsiveDialog open width={520} picture={<Magnet kid={kid} size="large" />} title={`Magnet von ${kid.name}`} onClose={onClose}>
      <MagnetPicker kid={kid} kids={kids} onChange={shape => { onChange(shape); onClose(); }} />
    </ResponsiveDialog>
  );
}
