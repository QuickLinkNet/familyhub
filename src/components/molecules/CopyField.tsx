import { CheckRounded, ContentCopyRounded, LockOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useCopy } from '../../hooks/useCopy';

interface CopyFieldProps {
  label: string;
  value: string;
  /** Verdeckte Fassung eines Geheimnisses. Das Original zeigt sich nur, wenn Kopieren scheitert. */
  masked?: string;
}

export function CopyField({ label, value, masked }: CopyFieldProps) {
  const { copied, failed, copy } = useCopy();
  return (
    <div className="fh-copy-field" role="group" aria-label={label}>
      {masked && <LockOutlined aria-hidden="true" />}
      {failed
        ? <input readOnly autoFocus aria-label={`${label}, bitte von Hand kopieren`} value={value} onFocus={event => event.target.select()} />
        : <span>{masked ?? value}</span>}
      <Button variant="outlined" startIcon={copied ? <CheckRounded /> : <ContentCopyRounded />} aria-label={`${label} kopieren`} onClick={() => void copy(value)}><span aria-live="polite">{copied ? 'Kopiert' : 'Kopieren'}</span></Button>
    </div>
  );
}
