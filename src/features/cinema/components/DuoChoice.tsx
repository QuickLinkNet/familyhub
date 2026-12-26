import { Button } from '@mui/material';
import { useState } from 'react';
import { PeoplePicker } from '../../../components/molecules/PeoplePicker';
import { StatePanel } from '../../../components/molecules/StatePanel';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { useChooseMembers } from '../hooks/useCinema';
import type { CinemaOverview } from '../types/cinema';

/** Bei mehr als zwei Erwachsenen: Wem gehört das Heimkino? */
export function DuoDialog({ overview, onClose }: { overview: CinemaOverview; onClose: () => void }) {
  const choose = useChooseMembers();
  const [ids, setIds] = useState(() => overview.members.map(member => member.id));
  return (
    <ResponsiveDialog
      open
      eyebrow="Heimkino"
      title="Wem gehört es?"
      onClose={onClose}
      onSubmit={() => choose.mutate(ids, { onSuccess: onClose })}
      error={choose.error && errorMessage(choose.error, 'Die Auswahl konnte nicht gespeichert werden.')}
      actions={<><Button onClick={onClose}>Abbrechen</Button><Button type="submit" variant="contained" disabled={ids.length !== 2 || choose.isPending}>Speichern</Button></>}
    >
      <p className="fh-cine-hint">Genau zwei Erwachsene. Alle anderen sehen das Heimkino nicht.</p>
      <PeoplePicker label="Personen" people={overview.candidates} value={ids} limit={2} onChange={setIds} />
    </ResponsiveDialog>
  );
}

export function DuoSetup({ overview }: { overview: CinemaOverview }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <StatePanel
        emoji="🍿"
        title="Wem gehört das Heimkino?"
        description={overview.canSetUp ? 'Es ist für genau zwei Erwachsene. Danach geht es los.' : 'Bitte einmal in der Administration festlegen lassen, für welche zwei es ist.'}
        action={overview.canSetUp && <Button variant="contained" onClick={() => setOpen(true)}>Zwei auswählen</Button>}
      />
      {open && <DuoDialog overview={overview} onClose={() => setOpen(false)} />}
    </>
  );
}
