import { Button } from '@mui/material';
import { useState } from 'react';

const preview = 2;

/** Zubereitung: erst die zwei ersten Schritte, auf Wunsch alle. */
export function CaughtSteps({ steps }: { steps: string[] }) {
  const [open, setOpen] = useState(false);
  const hidden = steps.length - preview;
  return (
    <section className="fh-catch-steps">
      <h4><i aria-hidden="true">👩‍🍳</i>Zubereitung</h4>
      <ol>{(open ? steps : steps.slice(0, preview)).map((step, index) => <li key={index}><i aria-hidden="true">{index + 1}</i><span>{step}</span></li>)}</ol>
      {!open && hidden > 0 && <Button type="button" onClick={() => setOpen(true)}>{hidden === 1 ? 'und 1 weiterer Schritt' : `und ${hidden} weitere Schritte`}</Button>}
    </section>
  );
}
