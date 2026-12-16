import { Switch } from '@mui/material';
import { useId, type ReactNode } from 'react';

interface SwitchRowProps {
  title: string;
  note?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

/** Schalter rechts, links Titel und ein erklärender Satz. */
export function SwitchRow({ title, note, checked, disabled = false, onChange }: SwitchRowProps) {
  const id = useId();
  return (
    <div className="fh-switch-row">
      <label htmlFor={id}><strong>{title}</strong>{note && <small id={`${id}-note`}>{note}</small>}</label>
      <Switch checked={checked} disabled={disabled} onChange={event => onChange(event.target.checked)} slotProps={{ input: { id, role: 'switch', 'aria-describedby': note ? `${id}-note` : undefined } }} />
    </div>
  );
}
