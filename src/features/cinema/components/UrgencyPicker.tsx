import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { urgencies, urgencyLabels } from '../constants/labels';
import type { DuoSide } from '../hooks/useCinemaRoom';
import { Flame } from './FlameScale';

interface UrgencyPickerProps {
  label: string;
  /** 0 = noch nichts gewählt */
  value: number;
  onChange: (urgency: number) => void;
  /** Nur Flammen, das Wort steht daneben. */
  compact?: boolean;
  side?: DuoSide;
}

/** Wie dringend? Fünf Stufen von „Irgendwann“ bis „Brennt!“. */
export function UrgencyPicker({ label, value, onChange, compact = false, side = 'one' }: UrgencyPickerProps) {
  return (
    <div className={`fh-urgency${compact ? ' is-compact' : ''}`} data-side={side}>
      <ChoiceChips
        label={label}
        value={String(value)}
        onChange={next => onChange(Number(next))}
        options={urgencies.map(step => ({ value: String(step), label: compact ? null : urgencyLabels[step], name: urgencyLabels[step], icon: <Flame lit={step <= value} /> }))}
      />
    </div>
  );
}
