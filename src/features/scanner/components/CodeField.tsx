import { ArrowForwardRounded } from '@mui/icons-material';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { cleanCode } from '../utils/codes';

/** Ohne Kamera: die Zahlen unter den Strichen eintippen. */
export function CodeField({ onCode }: { onCode: (code: string) => void }) {
  const [value, setValue] = useState('');
  const [isWrong, setIsWrong] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const code = cleanCode(value);
    setIsWrong(!code);
    if (code) { onCode(code); setValue(''); }
  };
  return (
    <form className="fh-code-field" onSubmit={submit}>
      <TextField
        fullWidth
        value={value}
        error={isWrong}
        helperText={isWrong ? 'Das passt nicht. Es sind 8 oder 13 Ziffern.' : undefined}
        placeholder="Nummer eintippen"
        onChange={event => { setValue(event.target.value.replace(/[^\d ]/g, '')); setIsWrong(false); }}
        slotProps={{
          htmlInput: { 'aria-label': 'Nummer unter dem Strichcode', inputMode: 'numeric', autoComplete: 'off', maxLength: 17 },
          input: { endAdornment: <InputAdornment position="end"><IconButton type="submit" aria-label="Nummer übernehmen" disabled={!value.trim()}><ArrowForwardRounded /></IconButton></InputAdornment> },
        }}
      />
    </form>
  );
}
