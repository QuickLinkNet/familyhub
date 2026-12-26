import { AddRounded, DeleteOutlineRounded, RemoveRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';

interface CountStepperProps {
  /** Worum es geht, zum Vorlesen. */
  label: string;
  value: number;
  max?: number;
  onChange: (value: number) => void;
  /** Bei 1 wird aus dem Minus ein Papierkorb. */
  onRemove?: () => void;
}

/** Kleine Menge am Ende einer Zeile. */
export function CountStepper({ label, value, max = 99, onChange, onRemove }: CountStepperProps) {
  const removes = value <= 1 && onRemove !== undefined;
  return (
    <span className="fh-count-stepper" role="group" aria-label={`Menge ${label}`}>
      <IconButton aria-label={removes ? `${label} entfernen` : `Weniger ${label}`} disabled={value <= 1 && !removes} onClick={() => (removes ? onRemove() : onChange(value - 1))}>{removes ? <DeleteOutlineRounded /> : <RemoveRounded />}</IconButton>
      <b aria-live="polite">{value}</b>
      <IconButton aria-label={`Mehr ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}><AddRounded /></IconButton>
    </span>
  );
}
