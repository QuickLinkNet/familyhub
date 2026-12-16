import { CheckRounded } from '@mui/icons-material';
import { paletteAccent } from '../../theme/paletteAccent';
import { ChoiceChips } from './ChoiceChips';

interface ColorPickerProps {
  label: string;
  colors: readonly string[];
  value: string;
  onChange: (color: string) => void;
  /** Schon vergebene Farben mit dem Namen der Person. Sie bleiben wählbar. */
  taken?: ReadonlyMap<string, string>;
}

/** Farbe aus der Palette wählen, jede Farbe hat einen Namen. */
export function ColorPicker({ label, colors, value, onChange, taken }: ColorPickerProps) {
  return (
    <ChoiceChips
      className="fh-color-picker"
      label={label}
      variant="swatch"
      value={value}
      onChange={onChange}
      options={colors.map(color => {
        const accent = paletteAccent(color);
        const owner = taken?.get(color);
        return {
          value: color,
          label: null,
          name: owner ? `${accent.label}, schon vergeben` : accent.label,
          icon: <span className="fh-color-dot" style={accent.css}>{color === value ? <CheckRounded /> : owner?.[0]}</span>,
        };
      })}
    />
  );
}
