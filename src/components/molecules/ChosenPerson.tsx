import type { CSSProperties } from 'react';
import { ExpandMoreRounded } from '@mui/icons-material';

interface ChosenPersonProps {
  name: string;
  disabled?: boolean;
  /** Fehlt, wenn es niemanden zum Wechseln gibt. */
  onChange?: () => void;
}

/** Der gewählte Name mitten im Satz. Antippen zeigt wieder alle. Lange Namen werden kleiner statt abgeschnitten. */
export function ChosenPerson({ name, disabled = false, onChange }: ChosenPersonProps) {
  const style = { '--letters': name.length } as CSSProperties;
  if (!onChange) return <span className="fh-chosen" style={style}><span>{name}</span></span>;
  return (
    <button type="button" className="fh-chosen" style={style} disabled={disabled} aria-label={`${name}, Profil wechseln`} onClick={onChange}>
      <span>{name}</span>
      <ExpandMoreRounded aria-hidden="true" />
    </button>
  );
}
