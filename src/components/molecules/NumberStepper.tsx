import { AddRounded, RemoveRounded } from '@mui/icons-material';
import { IconButton, InputBase } from '@mui/material';
import { useEffect, useState } from 'react';

interface NumberStepperProps {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

/** Zahl mit Minus und Plus, auch tippbar. Außerhalb der Grenzen wird beim Verlassen gerundet. */
export function NumberStepper({ label, unit, value, min, max, onChange }: NumberStepperProps) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const apply = (next: number) => {
    const valid = Math.min(max, Math.max(min, Math.round(next) || min));
    setText(String(valid));
    onChange(valid);
  };
  return (
    <div className="fh-stepper" role="group" aria-label={label}>
      <IconButton aria-label={`Weniger ${unit}`} disabled={value <= min} onClick={() => apply(value - 1)}><RemoveRounded /></IconButton>
      <InputBase
        value={text}
        onChange={event => setText(event.target.value.replace(/\D/g, ''))}
        onBlur={() => apply(Number(text))}
        onKeyDown={event => { if (event.key === 'Enter') apply(Number(text)); }}
        inputProps={{ inputMode: 'numeric', 'aria-label': label }}
      />
      <span>{unit}</span>
      <IconButton aria-label={`Mehr ${unit}`} disabled={value >= max} onClick={() => apply(value + 1)}><AddRounded /></IconButton>
    </div>
  );
}
