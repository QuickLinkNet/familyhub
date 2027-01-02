import { DeleteOutlineRounded, PushPinRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { CountedField } from '../../../components/molecules/CountedField';
import { RepeatRemoval } from '../../../components/molecules/RepeatRemoval';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { MagnetFaceFields } from '../../../components/organisms/MagnetFaceFields';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { magnetGroups, magnetIcons, plannerGroup } from '../constants/magnetGroups';
import { useAddOwnMagnet, useChangeMagnet, usePinMagnet } from '../hooks/usePlanner';
import { useMagnetPlan } from '../hooks/useMagnetPlan';
import type { PlannerCell, PlannerItem, PlannerPerson, TrayMagnet } from '../types/planner';
import { itemFace } from '../utils/guessMagnet';
import { dayName, repeatLabel } from '../utils/plannerText';
import { MagnetPlanFields } from './MagnetPlanFields';
import { MagnetTile } from './MagnetTile';

export type MagnetJob =
  | { kind: 'pin'; magnet: TrayMagnet; cell: PlannerCell }
  | { kind: 'own'; cell: PlannerCell }
  | { kind: 'edit'; item: PlannerItem };

interface MagnetSheetProps {
  job: MagnetJob;
  people: PlannerPerson[];
  days: string[];
  onRemove: (item: PlannerItem, always: boolean) => void;
  onDone: (message: string) => void;
  onClose: () => void;
}

/** „Wer ist wo?“ hat feste Orte und ist keine Farbe für eigene Magnete. */
const ownGroups = magnetGroups.filter(group => group.key !== 'alltag');
const blank: TrayMagnet = { group: 'besonders', icon: '⭐', title: '' };

/** Magnet anheften, einen eigenen machen oder einen hängenden ändern. */
export function MagnetSheet({ job, people, days, onRemove, onDone, onClose }: MagnetSheetProps) {
  const item = job.kind === 'edit' ? job.item : null;
  const everyone = people.map(person => person.id);
  const [face, setFace] = useState<TrayMagnet>(() => (item ? itemFace(item) : job.kind === 'pin' ? job.magnet : blank));
  const [keep, setKeep] = useState(true);
  const [asking, setAsking] = useState(false);
  const asTask = item ? item.kind === 'TASK' : face.asTask === true;
  const form = useMagnetPlan(item
    ? { ...item, memberIds: item.memberIds.length || asTask ? item.memberIds : everyone, weekly: item.repeat === 'WEEKLY' }
    : { date: job.kind === 'edit' ? '' : job.cell.date, dayPart: job.kind === 'edit' ? null : job.cell.part ?? 'AFTERNOON', time: null, memberIds: asTask ? [] : everyone, weekly: false, surprise: false });
  const pin = usePinMagnet();
  const change = useChangeMagnet();
  const keepOwn = useAddOwnMagnet();
  const pending = pin.isPending || change.isPending || keepOwn.isPending;
  const failure = pin.error ?? change.error ?? keepOwn.error;
  const title = face.title.trim();
  const ready = form.ready && title.length >= 2 && (asTask || form.plan.memberIds.length > 0);
  // Wiederholte Aufgaben hängen als eine Karte da, dort gibt es keinen einzelnen Tag.
  const repeats = Boolean(item?.repeat) && item?.kind !== 'TASK';
  const fixedRepeat = item && item.repeat && item.repeat !== 'WEEKLY' ? repeatLabel(item) : undefined;

  const save = async () => {
    if (!ready || pending) return;
    const clean = { group: face.group, icon: face.icon, title };
    try {
      if (item) await change.mutateAsync({ ref: item.ref, input: { ...clean, ...form.plan, from: item.date } });
      else {
        await pin.mutateAsync({ ...clean, ...form.plan, asTask });
        if (job.kind === 'own' && keep) await keepOwn.mutateAsync(clean);
      }
      onDone(item ? `„${title}“ ist geändert.` : `Klack! „${title}“ hängt am ${dayName(form.plan.date)}.`);
    } catch { /* Die Meldung steht im Blatt. */ }
  };

  return (
    <ResponsiveDialog
      open
      eyebrow={item ? 'Hängt im Planer' : plannerGroup(face.group).label}
      title={item ? 'Magnet ändern' : job.kind === 'own' ? 'Eigener Magnet' : title}
      onClose={onClose}
      onSubmit={() => void save()}
      error={failure && errorMessage(failure, 'Der Magnet konnte nicht gespeichert werden.')}
      actions={asking && item
        ? <RepeatRemoval allLabel="Immer" onKeep={() => setAsking(false)} onDay={() => onRemove(item, false)} onAll={() => onRemove(item, true)} />
        : <>
          {item && <Button className="is-start" color="error" startIcon={<DeleteOutlineRounded />} disabled={pending} onClick={() => (repeats ? setAsking(true) : onRemove(item, true))}>Abnehmen</Button>}
          <Button type="submit" variant="contained" startIcon={<PushPinRounded />} disabled={!ready || pending}>{item ? 'Speichern' : 'Anheften'}</Button>
        </>}
    >
      <div className="fh-tile-preview"><MagnetTile face={{ ...face, title: title || 'Dein Magnet' }} /></div>
      {job.kind === 'own' && <MagnetFaceFields face={face} onChange={setFace} label="Was steht darauf?" placeholder="Zum Beispiel: Hühner besuchen" icons={magnetIcons} groups={ownGroups} />}
      {item && <CountedField id="magnet-title" label="Was steht darauf?" maxLength={80} value={face.title} onChange={next => setFace({ ...face, title: next })} />}
      <MagnetPlanFields form={form} people={people} days={days} asTask={asTask} fixedRepeat={fixedRepeat} />
      {job.kind === 'own' && <SwitchRow title="Im Kasten behalten" note="Dann könnt ihr ihn jederzeit wieder anheften." checked={keep} onChange={setKeep} />}
    </ResponsiveDialog>
  );
}
