import { Button, TextField } from '@mui/material';
import { useId, useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';

/** Wenn eine Seite uns nicht reinlässt: Zutaten kopieren und hier einfügen. */
export function CatchTextForm({ pending, onRead }: { pending: boolean; onRead: (text: string) => void }) {
  const id = useId();
  const [text, setText] = useState('');
  return (
    <div className="fh-catch-text">
      <FormField label="Zutaten" note="Eine pro Zeile" htmlFor={id}>
        <TextField id={id} multiline minRows={5} maxRows={10} fullWidth autoFocus value={text} placeholder={'500 g Rinderhack\n2 Zwiebeln\n1 EL Öl'} onChange={event => setText(event.target.value)} slotProps={{ htmlInput: { maxLength: 6000 } }} />
      </FormField>
      <Button type="button" variant="contained" disabled={pending || text.trim().length < 3} onClick={() => onRead(text)}>Zutaten übernehmen</Button>
    </div>
  );
}
