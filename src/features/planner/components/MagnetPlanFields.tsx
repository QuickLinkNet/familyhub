import { AccessTimeRounded, TodayRounded } from '@mui/icons-material';
import { TextField } from '@mui/material';
import type { ReactNode } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { FormField } from '../../../components/molecules/FormField';
import { PeoplePicker } from '../../../components/molecules/PeoplePicker';
import { PersonPicker } from '../../../components/molecules/PersonPicker';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { formatDay, shortWeekday } from '../../../utils/dates';
import { dayParts } from '../constants/magnetGroups';
import type { MagnetPlanForm, WhenChoice } from '../hooks/useMagnetPlan';
import type { PlannerPerson } from '../types/planner';

interface MagnetPlanFieldsProps {
  form: MagnetPlanForm;
  people: PlannerPerson[];
  days: string[];
  /** Aufgaben haben eine Person, keine Uhrzeit und keine Überraschung. */
  asTask: boolean;
  /** Wiederholt sich anders als wöchentlich: Das ändert nur der Kalender. */
  fixedRepeat?: string;
}

/** Wer ist dabei? Welcher Tag? Wann? Jede Woche? Überraschung? */
export function MagnetPlanFields({ form, people, days, asTask, fixedRepeat }: MagnetPlanFieldsProps) {
  const { plan, when, time } = form;
  const choices = days.includes(plan.date) ? days : [plan.date, ...days];
  const extra: { value: WhenChoice; label: string; icon: ReactNode }[] = asTask ? [] : [
    { value: 'TIME', label: 'Uhrzeit', icon: <AccessTimeRounded /> },
    { value: 'DAY', label: 'Ganzer Tag', icon: <TodayRounded /> },
  ];
  return (
    <>
      <FormField label={asTask ? 'Wer macht das?' : 'Wer ist dabei?'}>
        {asTask
          ? <PersonPicker label="Wer macht das?" people={people} value={plan.memberIds[0] ?? ''} onChange={id => form.setMemberIds(id ? [id] : [])} nobody="Wer Zeit hat" />
          : <PeoplePicker label="Wer ist dabei?" people={people} value={plan.memberIds} onChange={form.setMemberIds} />}
      </FormField>
      <FormField label="Welcher Tag?">
        <ChoiceChips
          className="fh-day-choices"
          label="Welcher Tag?"
          value={plan.date}
          onChange={form.setDate}
          options={choices.map(date => ({ value: date, name: formatDay(date, { weekday: 'long', day: 'numeric', month: 'long' }), label: <><b>{shortWeekday(date)}</b><small>{Number(date.slice(8))}.</small></> }))}
        />
      </FormField>
      <FormField label="Wann?">
        <ChoiceChips<WhenChoice>
          className="fh-when-choices"
          label="Wann?"
          value={when}
          onChange={form.setWhen}
          options={[...dayParts.map(({ key, label, icon }) => ({ value: key as WhenChoice, label, icon: <span aria-hidden="true">{icon}</span> })), ...extra]}
        />
        {when === 'TIME' && <TextField className="fh-when-time" type="time" required value={time} onChange={event => form.setTime(event.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Uhrzeit' } }} />}
      </FormField>
      {fixedRepeat
        ? <p className="fh-form-hint"><span>Dieser Termin kommt {fixedRepeat}. Das änderst du im Kalender.</span></p>
        : <SwitchRow title="Jede Woche" note={`Hängt dann immer am ${formatDay(plan.date, { weekday: 'long' })}.`} checked={plan.weekly} onChange={form.setWeekly} />}
      {!asTask && <SwitchRow title="Überraschung 🎁" note="Kinder und der Wandbildschirm sehen nur ein Fragezeichen." checked={plan.surprise} onChange={form.setSurprise} />}
    </>
  );
}
