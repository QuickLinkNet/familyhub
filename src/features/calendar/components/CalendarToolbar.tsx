import { Box } from '@mui/material';
import type { FamilyMember } from '../../family/types/familyMember';
import { CalendarFilters, type CalendarFilterOption } from './CalendarFilters';
import type { CalendarView } from './CalendarHeader';
import { CalendarPeriodNavigation } from './CalendarPeriodNavigation';

interface CalendarToolbarProps {
  view: CalendarView;
  periodLabel: string;
  members: FamilyMember[];
  calendars: CalendarFilterOption[];
  memberIds: string[];
  calendarIds: string[];
  search: string;
  searchResultCount: number;
  searchTotalCount: number;
  defaultSaved: boolean;
  loadingDefault: boolean;
  savingDefault: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onMembersChange: (ids: string[]) => void;
  onCalendarsChange: (ids: string[]) => void;
  onSearchChange: (value: string) => void;
  onSaveDefault: () => void;
}

export function CalendarToolbar(props: CalendarToolbarProps) {
  return <Box className="fh-calendar-toolbar">
    <CalendarPeriodNavigation view={props.view} label={props.periodLabel} onPrevious={props.onPrevious} onNext={props.onNext} onToday={props.onToday} />
    <CalendarFilters members={props.members} calendars={props.calendars} memberIds={props.memberIds} calendarIds={props.calendarIds} search={props.search} searchResultCount={props.searchResultCount} searchTotalCount={props.searchTotalCount} onMembersChange={props.onMembersChange} onCalendarsChange={props.onCalendarsChange} onSearchChange={props.onSearchChange} defaultSaved={props.defaultSaved} loadingDefault={props.loadingDefault} savingDefault={props.savingDefault} onSaveDefault={props.onSaveDefault} />
  </Box>;
}
