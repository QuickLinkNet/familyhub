import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { paletteAccent } from '../../../theme/paletteAccent';
import { magnetShapes } from '../constants/magnetShapes';
import type { BoardKid, MagnetShape } from '../types/board';
import { MagnetIcon } from './MagnetIcon';

interface MagnetPickerProps {
  kid: BoardKid;
  kids: BoardKid[];
  onChange: (shape: MagnetShape) => void;
}

/** Form des eigenen Magneten. Was ein Geschwister hat, ist vergeben, sonst verwechselt man sie an der Tafel. */
export function MagnetPicker({ kid, kids, onChange }: MagnetPickerProps) {
  const ownerOf = (shape: MagnetShape) => kids.find(other => other.id !== kid.id && other.magnet === shape);
  return (
    <div style={paletteAccent(kid.color).css}>
      <ChoiceChips<MagnetShape>
        className="fh-shape-picker"
        label={`Magnet von ${kid.name}`}
        variant="tile"
        value={kid.magnet}
        onChange={onChange}
        options={magnetShapes.map(({ key, label }) => {
          const owner = ownerOf(key);
          return { value: key, label: owner ? `hat ${owner.name}` : label, name: owner ? `${label}, hat schon ${owner.name}` : label, icon: <MagnetIcon shape={key} />, disabled: Boolean(owner) };
        })}
      />
    </div>
  );
}
