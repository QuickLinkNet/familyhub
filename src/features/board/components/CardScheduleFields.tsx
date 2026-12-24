import { FormField } from '../../../components/molecules/FormField';
import { PeoplePicker } from '../../../components/molecules/PeoplePicker';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { WeekdayPicker } from '../../../components/molecules/WeekdayPicker';
import type { CardSchedule } from '../hooks/useCardSchedule';
import { Magnet } from './Magnet';

/** „Für wen?“ und die Wochentage einer Karte. */
export function CardScheduleFields({ schedule }: { schedule: CardSchedule }) {
  const { kids, who, setWho, chosen, split, setSplit, days, setDays, daysOf, setDaysOf } = schedule;
  return (
    <>
      <FormField label="Für wen?">
        <PeoplePicker label="Für wen?" people={kids} value={who} onChange={setWho} picture={kid => <Magnet kid={kid} size="small" />} />
      </FormField>
      {split
        ? chosen.map(kid => <WeekdayPicker key={kid.id} label={`Tage für ${kid.name}`} value={daysOf(kid.id)} onChange={next => setDaysOf(kid.id, next)} />)
        : <WeekdayPicker label="An welchen Tagen?" value={days} onChange={setDays} />}
      {chosen.length > 1 && <SwitchRow title="Jedes Kind hat eigene Tage" note={`Zum Beispiel: ${chosen[0].name} am Montag, ${chosen[1].name} am Dienstag.`} checked={split} onChange={setSplit} />}
    </>
  );
}
