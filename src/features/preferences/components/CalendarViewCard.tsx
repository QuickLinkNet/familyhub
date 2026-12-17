import { CalendarMonthOutlined } from '@mui/icons-material';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { PanelCard } from '../../../components/molecules/PanelCard';
import type { CalendarPreferenceView } from '../types/profilePreferences';

const views: Array<{ value: CalendarPreferenceView; label: string; picture: string }> = [
  { value: 'DAY', label: 'Tag', picture: 'M6 5h16v14H6z' },
  { value: 'TIMELINE', label: 'Timeline', picture: 'M4 7h11M9 12h13M6 17h9' },
  { value: 'FIVE_DAY', label: '5 Tage', picture: 'M4 5v14M9 5v14M14 5v14M19 5v14M24 5v14' },
  { value: 'WEEK', label: 'Woche', picture: 'M4 5h20v14H4zM4 10h20M11 5v14M17 5v14' },
  { value: 'MONTH', label: 'Monat', picture: 'M4 5h20v14H4zM4 9.7h20M4 14.3h20M9 5v14M14 5v14M19 5v14' },
];

export function CalendarViewCard({ value, onChange }: { value: CalendarPreferenceView; onChange: (view: CalendarPreferenceView) => void }) {
  return (
    <PanelCard title="Kalender öffnet mit" icon={<CalendarMonthOutlined />}>
      <ChoiceChips
        className="fh-view-picker"
        label="Kalender öffnet mit"
        variant="tile"
        value={value}
        onChange={onChange}
        options={views.map(({ picture, ...view }) => ({ ...view, icon: <svg viewBox="0 0 28 24" aria-hidden="true"><path d={picture} /></svg> }))}
      />
    </PanelCard>
  );
}
