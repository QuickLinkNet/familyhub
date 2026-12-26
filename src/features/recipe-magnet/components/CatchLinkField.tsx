import { CheckRounded, LinkRounded } from '@mui/icons-material';
import { CircularProgress, InputBase } from '@mui/material';
import { siteName } from '../utils/links';

interface CatchLinkFieldProps {
  value: string;
  state: 'idle' | 'catching' | 'caught' | 'failed';
  onChange: (value: string) => void;
}

/** Das eine Feld: Link einfügen, der Rest geht von selbst. */
export function CatchLinkField({ value, state, onChange }: CatchLinkFieldProps) {
  return (
    <label className={`fh-catch-link is-${state}`}>
      <LinkRounded />
      <InputBase
        fullWidth
        autoFocus={!value}
        value={value}
        placeholder="Rezept-Link hier einfügen"
        inputProps={{ 'aria-label': 'Link zum Rezept', inputMode: 'url', autoCapitalize: 'none', autoComplete: 'off', spellCheck: false, enterKeyHint: 'go' }}
        onChange={event => onChange(event.target.value)}
        onFocus={event => event.target.select()}
      />
      <span role="status">
        {state === 'catching' && <><CircularProgress size={18} color="inherit" aria-hidden="true" /><b>Schaut bei {siteName(value)}</b></>}
        {state === 'caught' && <><CheckRounded /><b>Gefangen</b></>}
      </span>
    </label>
  );
}
