import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { formatDay } from '../../../utils/dates';
import type { PlannerCell, PlannerItem, PlannerPerson, PlannerWeek } from '../types/planner';
import { PlannerDayCard } from './PlannerDayCard';

interface DaySheetProps {
  week: PlannerWeek;
  date: string;
  onOpen: (item: PlannerItem) => void;
  onAdd?: (cell: PlannerCell) => void;
  onPlace?: (person: PlannerPerson | null, date: string) => void;
  onClose: () => void;
}

/** Ein Tag groß, zum Beispiel wenn im Raster nicht alle Magnete Platz haben. */
export function DaySheet({ week, date, onClose, ...day }: DaySheetProps) {
  return (
    <ResponsiveDialog open width={560} eyebrow={formatDay(date, { day: 'numeric', month: 'long' })} title={date === week.today ? 'Heute' : formatDay(date, { weekday: 'long' })} onClose={onClose}>
      <PlannerDayCard {...day} week={week} date={date} freshId={null} bare />
    </ResponsiveDialog>
  );
}
