import { CheckRounded } from '@mui/icons-material';
import { Button, ButtonBase, Skeleton } from '@mui/material';
import { useState } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { cinemaImageUrl } from '../api/cinemaApi';
import { useProviders, useSaveSubscriptions } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';

/** Welche Streamingdienste ihr habt. Danach richten sich „im Abo“ und der Filter beim Kinoabend. */
export function SubscriptionDialog({ onClose }: { onClose: () => void }) {
  const { overview } = useCinemaRoom();
  const providers = useProviders(true);
  const save = useSaveSubscriptions();
  const [chosen, setChosen] = useState(overview.subscriptions);
  const toggle = (id: number) => setChosen(current => (current.includes(id) ? current.filter(known => known !== id) : [...current, id]));
  const error = save.error ?? providers.error;
  return (
    <ResponsiveDialog
      open
      eyebrow="Heimkino"
      title="Welche Abos habt ihr?"
      onClose={onClose}
      onSubmit={() => save.mutate(chosen, { onSuccess: onClose })}
      error={error && errorMessage(error, 'Die Anbieter konnten nicht geladen werden.')}
      actions={<><Button onClick={onClose}>Abbrechen</Button><Button type="submit" variant="contained" disabled={save.isPending || !providers.data}>Speichern</Button></>}
    >
      <p className="fh-cine-hint">Ohne Auswahl zählt jeder Dienst als vorhanden.</p>
      <div className="fh-provider-choice" role="group" aria-label="Streamingdienste">
        {providers.isLoading && Array.from({ length: 8 }, (_, index) => <Skeleton key={index} variant="rounded" height={56} />)}
        {providers.data?.map(({ id, name, logo }) => {
          const on = chosen.includes(id);
          return <ButtonBase key={id} className={on ? 'is-selected' : undefined} aria-pressed={on} onClick={() => toggle(id)}>{logo && <img src={cinemaImageUrl('w92', logo)} alt="" loading="lazy" />}<span>{name}</span>{on && <CheckRounded />}</ButtonBase>;
        })}
      </div>
      <p className="fh-cine-hint">Quelle: JustWatch</p>
    </ResponsiveDialog>
  );
}
