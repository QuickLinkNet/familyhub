import { Button } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { FormField } from '../../../components/molecules/FormField';
import { PersonPicker } from '../../../components/molecules/PersonPicker';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { WeekdayPicker } from '../../../components/molecules/WeekdayPicker';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { formatDay, parseDay } from '../../../utils/dates';
import { places } from '../constants/magnetGroups';
import { useSetPlace } from '../hooks/usePlanner';
import type { PlaceKey, PlannerPerson, PlannerPlace } from '../types/planner';
import { dayName, softBreaks } from '../utils/plannerText';

export interface PlaceJob { person: PlannerPerson | null; date: string; place?: PlaceKey }

interface PlaceSheetProps {
  job: PlaceJob;
  people: PlannerPerson[];
  known: PlannerPlace[];
  onDone: (message: string) => void;
  onClose: () => void;
}

type Choice = PlaceKey | 'FREE';
/** Diese Orte sind meistens jede Woche gleich, Urlaub und Krank nicht. */
const routine: Choice[] = ['WORK', 'HOME', 'KITA', 'NAP'];

/** „Wer ist wo?“: ein Ort für einen Tag, auf Wunsch jede Woche. Ohne Person wird sie hier gewählt. */
export function PlaceSheet({ job, people, known, onDone, onClose }: PlaceSheetProps) {
  const [memberId, setMemberId] = useState(job.person?.id ?? people[0]?.id ?? '');
  const now = known.find(place => place.memberId === memberId && place.date === job.date);
  const [chosen, setChosen] = useState<Choice | null>(job.place ?? null);
  const value = chosen ?? (now && now.place !== 'SCHOOL' ? now.place : null);
  const [weeklyChoice, setWeekly] = useState<boolean | null>(null);
  const weekly = weeklyChoice ?? (!now && value !== null && routine.includes(value));
  const [weekdays, setWeekdays] = useState(() => [parseDay(job.date).getDay() || 7]);
  const save = useSetPlace();
  const person = people.find(entry => entry.id === memberId);
  const ready = person && value && (!weekly || weekdays.length > 0) && !save.isPending;
  const submit = () => {
    if (!ready) return;
    const label = places.find(entry => entry.key === value)?.label ?? 'frei';
    save.mutate({ memberId, date: job.date, place: value === 'FREE' ? null : value, weekly, weekdays }, {
      onSuccess: () => onDone(`${person.name}: ${label} ${weekly ? 'jede Woche' : `am ${dayName(job.date)}`}`),
    });
  };
  return (
    <ResponsiveDialog
      open
      width={520}
      eyebrow={formatDay(job.date, { weekday: 'long', day: 'numeric', month: 'long' })}
      title={job.person ? `Wo ist ${job.person.name}?` : 'Wer ist wo?'}
      onClose={onClose}
      onSubmit={submit}
      error={save.error && errorMessage(save.error, 'Das konnte nicht gespeichert werden.')}
      actions={<Button type="submit" variant="contained" disabled={!ready}>Speichern</Button>}
    >
      {!job.person && <FormField label="Wer?"><PersonPicker label="Wer?" people={people} value={memberId} onChange={setMemberId} /></FormField>}
      <FormField label="Wo?">
        <ChoiceChips<Choice>
          label="Wo?"
          variant="tile"
          value={value ?? ('' as Choice)}
          onChange={setChosen}
          options={[...places.map(({ key, label, icon }) => ({ value: key as Choice, label: softBreaks(label), icon: <span className="fh-place-icon" aria-hidden="true">{icon}</span> })), { value: 'FREE', label: 'Frei', icon: <span className="fh-place-icon" aria-hidden="true">✨</span> }]}
        />
      </FormField>
      <SwitchRow title="Jede Woche so" note="Einzelne Tage könnt ihr trotzdem ändern." checked={weekly} onChange={setWeekly} />
      {weekly && <WeekdayPicker label="An welchen Tagen?" value={weekdays} onChange={setWeekdays} />}
      {person?.role === 'CHILD' && <p className="fh-form-hint"><span>Schule kommt von selbst aus dem <Link to="/school">Stundenplan</Link>.</span></p>}
    </ResponsiveDialog>
  );
}
