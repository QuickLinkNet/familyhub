import { Button } from '@mui/material';

interface RepeatRemovalProps {
  /** „Immer“ oder „Alle Termine“, je nachdem, was danach verschwindet. */
  allLabel: string;
  onKeep: () => void;
  onDay: () => void;
  onAll: () => void;
}

/** Rückfrage bei allem, was sich wiederholt: nur diesen einen Tag oder ganz. */
export function RepeatRemoval({ allLabel, onKeep, onDay, onAll }: RepeatRemovalProps) {
  return (
    <>
      <Button className="is-start" color="inherit" onClick={onKeep}>Behalten</Button>
      <Button color="error" onClick={onDay}>Nur diesen Tag</Button>
      <Button color="error" onClick={onAll}>{allLabel}</Button>
    </>
  );
}
