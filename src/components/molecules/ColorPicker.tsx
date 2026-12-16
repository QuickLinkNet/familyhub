import { CheckRounded } from '@mui/icons-material';
import { paletteAccent } from '../../theme/paletteAccent';
import { ChoiceChips } from './ChoiceChips';

interface ColorPickerProps {
  label: string;
  colors: readonly string[];
  value: string;
  onChange: (color: string) => void;
}

/** Farbe aus der Palette wählen, jede Farbe hat einen Namen. */
export function ColorPicker({ label, colors, value, onChange }: ColorPickerProps) {
  return (
    <ChoiceChips
      className="fh-color-picker"
      label={label}
      variant="swatch"
      value={value}
      onChange={onChange}
      options={colors.map(color => {
        const accent = paletteAccent(color);
        return { value: color, label: null, name: accent.label, icon: <span className="fh-color-dot" style={accent.css}>{color === value && <CheckRounded />}</span> };
      })}
    />
  );
}
