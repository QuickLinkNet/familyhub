import { OpenInNewRounded } from '@mui/icons-material';
import { Button, TextField } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { FormField } from '../../../components/molecules/FormField';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { useDeleteWallPhoto, useUpdateWallPresentation, useUploadWallPhoto } from '../../wall/hooks/useWallPresentation';
import type { WallPhoto, WallPresentationInput, WallPresentationSettings } from '../../wall/types/wallPresentation';
import type { FieldPanelProps } from '../types/field';
import { AdminPanel, PanelPart } from './AdminPanel';
import { WALL_PHOTO_LIMIT, WallPhotos } from './WallPhotos';
import { WallPreview } from './WallPreview';

export function WallPanel({ field, data, now, run }: FieldPanelProps<WallPresentationSettings>) {
  const [draft, setDraft] = useState<Partial<WallPresentationInput>>({});
  const update = useUpdateWallPresentation();
  const upload = useUploadWallPhoto();
  const remove = useDeleteWallPhoto();
  const removal = useUndoable<WallPhoto>({ delayMs: 5000, commit: photo => remove.mutateAsync(photo.id), failure: 'Das Foto konnte nicht entfernt werden.' });
  const photos = data.photos.filter(photo => !removal.marked.has(photo.id));
  const saved: WallPresentationInput = { greeting: data.greeting, weatherEnabled: data.weatherEnabled, weatherLocation: data.weatherLocation ?? '' };
  const form = { ...saved, ...draft };
  const input = { ...form, greeting: form.greeting.trim(), weatherLocation: form.weatherLocation.trim() };
  const changed = input.greeting !== saved.greeting || input.weatherEnabled !== saved.weatherEnabled || (input.weatherEnabled && input.weatherLocation !== saved.weatherLocation);
  const valid = input.greeting.length >= 2 && (!input.weatherEnabled || input.weatherLocation.length >= 2);
  const change = (part: Partial<WallPresentationInput>) => setDraft({ ...draft, ...part });
  const save = async () => {
    if (await run(() => update.mutateAsync(input), { success: 'Der Wandmodus ist gespeichert.', failure: 'Der Wandmodus konnte nicht gespeichert werden.' })) setDraft({});
  };
  return (
    <>
      <AdminPanel
        field={field}
        sentence="So sieht es bei euch an der Wand aus."
        actions={<Button variant="outlined" component={Link} to="/wall" startIcon={<OpenInNewRounded />}>Wandmodus öffnen</Button>}
        side={<>
          <form className="fh-wall-form" onSubmit={event => { event.preventDefault(); if (changed && valid && !update.isPending) void save(); }}>
            <FormField label="Begrüßung" htmlFor="wall-greeting"><TextField id="wall-greeting" fullWidth value={form.greeting} onChange={event => change({ greeting: event.target.value })} slotProps={{ htmlInput: { maxLength: 80 } }} /></FormField>
            <SwitchRow title="Wetter zeigen" checked={form.weatherEnabled} onChange={weatherEnabled => change({ weatherEnabled })} />
            {form.weatherEnabled && <FormField label="Wetter für" htmlFor="wall-location"><TextField id="wall-location" fullWidth placeholder="Ort oder Postleitzahl" value={form.weatherLocation} onChange={event => change({ weatherLocation: event.target.value })} /></FormField>}
            {changed && <div className="fh-button-pair"><Button disabled={update.isPending} onClick={() => setDraft({})}>Verwerfen</Button><Button type="submit" variant="contained" disabled={!valid || update.isPending}>{update.isPending ? 'Speichert …' : 'Speichern'}</Button></div>}
          </form>
          <PanelPart title={`Fotos · ${photos.length} von ${WALL_PHOTO_LIMIT}`} text={photos.length === 0 ? 'Ohne Fotos zeigt die Wand einen ruhigen Farbverlauf.' : undefined} />
          <WallPhotos
            photos={photos}
            canAdd={data.photos.length < WALL_PHOTO_LIMIT}
            uploading={upload.isPending}
            onAdd={photo => void run(() => upload.mutateAsync(photo), { success: 'Das Foto ist dabei.', failure: 'Das Foto konnte nicht hochgeladen werden.' })}
            onRemove={removal.request}
          />
        </>}
      >
        <WallPreview photoId={photos[0]?.id} greeting={form.greeting} showWeather={form.weatherEnabled} now={now} />
      </AdminPanel>
      <DeferredToast deferred={removal} message={removal.pending && 'Foto entfernt'} />
    </>
  );
}
