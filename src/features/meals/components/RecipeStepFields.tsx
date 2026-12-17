import { AddRounded, DeleteOutlineRounded } from '@mui/icons-material';
import { Button, IconButton, TextField } from '@mui/material';
import { useState } from 'react';
import { newStep, type StepDraft } from '../utils/recipeDraft';

const maxSteps = 30;

export function RecipeStepFields({ value, onChange }: { value: StepDraft[]; onChange: (value: StepDraft[]) => void }) {
  const [added, setAdded] = useState<string | null>(null);
  const add = () => {
    const next = newStep();
    setAdded(next.key);
    onChange([...value, next]);
  };
  return (
    <section className="fh-recipe-section">
      <h3>Zubereitung</h3>
      <ol>
        {value.map((step, index) => (
          <li className="fh-recipe-step" key={step.key}>
            <i aria-hidden="true">{index + 1}</i>
            <TextField multiline fullWidth autoFocus={step.key === added} value={step.text} placeholder="Was ist zu tun?" onChange={event => onChange(value.map(item => (item.key === step.key ? { ...item, text: event.target.value } : item)))} slotProps={{ htmlInput: { 'aria-label': `Schritt ${index + 1}`, maxLength: 500 } }} />
            <IconButton aria-label={`Schritt ${index + 1} entfernen`} onClick={() => onChange(value.filter(item => item.key !== step.key))}><DeleteOutlineRounded /></IconButton>
          </li>
        ))}
      </ol>
      <Button startIcon={<AddRounded />} disabled={value.length >= maxSteps} onClick={add}>Schritt</Button>
    </section>
  );
}
