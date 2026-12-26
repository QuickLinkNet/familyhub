import { SearchRounded } from '@mui/icons-material';
import { Button, CircularProgress, InputAdornment, TextField } from '@mui/material';
import { useState } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { FormField } from '../../../components/molecules/FormField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { kindLabels } from '../constants/labels';
import { useAddTitle } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import { useTitleSearch } from '../hooks/useTitleSearch';
import type { CinemaTitle, Suggestion, TitleKind } from '../types/cinema';
import { DuoScope } from './DuoScope';
import { NewTitlePreview } from './NewTitlePreview';
import { SearchResults } from './SearchResults';
import { UrgencyPicker } from './UrgencyPicker';

/** Ein Feld, der Rest kommt von allein. Ohne Filmdatenbank genügen Titel und Art. */
export function AddDialog({ onDone, onClose }: { onDone: (title: CinemaTitle) => void; onClose: () => void }) {
  const { overview: { connected }, partner } = useCinemaRoom();
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<Suggestion | null>(null);
  const [manual, setManual] = useState(false);
  const [kind, setKind] = useState<TitleKind>('movie');
  const [urgency, setUrgency] = useState(0);
  const search = useTitleSearch(text, connected);
  const add = useAddTitle();
  // Der erste neue Vorschlag ist gleich gewählt, meistens passt er.
  const picked = chosen ?? search.results.find(result => !result.titleId) ?? null;
  const isManual = !connected || manual;
  const ready = isManual ? text.trim().length > 0 : picked !== null;
  const type = (value: string) => { setText(value); setChosen(null); setManual(false); };
  const submit = () => {
    if (!ready || urgency === 0) return;
    const input = isManual ? { kind, title: text.trim(), urgency } : { kind: picked!.kind, sourceId: picked!.sourceId, urgency };
    add.mutate(input, { onSuccess: onDone });
  };
  const failure = add.error ?? (search.active ? search.error : null);
  return (
    <ResponsiveDialog
      open
      width={connected ? 1060 : 620}
      eyebrow="Heimkino"
      title="Was wollt ihr gucken?"
      onClose={onClose}
      onSubmit={submit}
      error={failure && errorMessage(failure, 'Das hat nicht geklappt. Bitte noch einmal versuchen.')}
      actions={<>
        {partner && <span className="fh-add-note is-start">{partner.name} bekommt Bescheid und bewertet selbst.</span>}
        <Button type="submit" variant="contained" disabled={!ready || urgency === 0 || add.isPending}>Auf die Liste</Button>
      </>}
    >
      <DuoScope className="fh-add">
        <TextField
          fullWidth
          autoFocus
          className="fh-add-search"
          value={text}
          onChange={event => type(event.target.value)}
          placeholder="Titel eintippen …"
          slotProps={{
            htmlInput: { 'aria-label': 'Film oder Serie suchen', maxLength: 100, autoComplete: 'off', enterKeyHint: 'search' },
            input: { startAdornment: <InputAdornment position="start"><SearchRounded /></InputAdornment>, endAdornment: search.active && search.isFetching ? <CircularProgress size={20} aria-label="Sucht" /> : undefined },
          }}
        />
        <div className={connected && search.active ? 'fh-add-columns' : undefined}>
          {connected && search.active && <SearchResults query={text} results={search.results} picked={picked} isManual={manual} onPick={suggestion => { setChosen(suggestion); setManual(false); }} onManual={search.isSettled ? () => setManual(true) : undefined} onLeave={onClose} />}
          {ready ? (
            <div className="fh-add-preview">
              {isManual
                ? <ChoiceChips className="fh-segment" label="Film oder Serie" value={kind} onChange={setKind} options={(['movie', 'series'] as const).map(value => ({ value, label: kindLabels[value].one }))} />
                : <NewTitlePreview key={`${picked!.kind}${picked!.sourceId}`} suggestion={picked!} />}
              <FormField label="Wie dringend ist dir das?"><UrgencyPicker label="Wie dringend ist dir das?" value={urgency} onChange={setUrgency} /></FormField>
            </div>
          ) : !search.active && <p className="fh-cine-hint">{connected ? 'Film oder Serie? Das erkennen wir selbst. Plakat, Handlung und Trailer kommen automatisch dazu.' : 'Die Filmdatenbank ist noch nicht verbunden. Titel und Art genügen, Plakat und Trailer kommen später mit neuen Einträgen.'}</p>}
        </div>
      </DuoScope>
    </ResponsiveDialog>
  );
}
