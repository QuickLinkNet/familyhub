import { CheckRounded } from '@mui/icons-material';
import { Checkbox } from '@mui/material';
import type { CSSProperties } from 'react';

interface CheckControlProps {
  checked: boolean;
  label: string;
  onChange: () => void;
  color?: string;
  disabled?: boolean;
  round?: boolean;
}

/** Abhaken überall gleich: 28 px Kästchen oder Kreis in einer 44 px Trefferfläche. */
export function CheckControl({ checked, label, onChange, color, disabled = false, round = false }: CheckControlProps) {
  return (
    <Checkbox
      className={`fh-check-control${round ? ' is-round' : ''}`}
      style={color ? { '--check-color': color } as CSSProperties : undefined}
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      inputProps={{ 'aria-label': label }}
      icon={<span className="fh-check-box" />}
      checkedIcon={<span className="fh-check-box is-checked"><CheckRounded /></span>}
    />
  );
}
