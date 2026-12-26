import { Button } from '@mui/material';

/** Kleine Zeile unter dem Stapel, nur für Erwachsene. */
export function PollAdultActions({ canCount, pending, onCount, onStop }: { canCount: boolean; pending: boolean; onCount: () => void; onStop: () => void }) {
  return (
    <div className="fh-table-links">
      {canCount && <Button disabled={pending} onClick={onCount}>Auszählen</Button>}
      <Button disabled={pending} onClick={onStop}>Abbrechen</Button>
    </div>
  );
}
