import { BookmarkAddedRounded, BookmarkAddRounded, RestartAltRounded, SearchRounded, TuneRounded } from '@mui/icons-material';
import { Button, Chip, Collapse, IconButton, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { FamilyMember } from '../../family/types/familyMember';
import { CalendarSearchField } from './CalendarSearchField';

export interface CalendarFilterOption { id: string; name: string; color: string; }
interface CalendarFiltersProps {
  members: FamilyMember[]; calendars: CalendarFilterOption[]; memberIds: string[]; calendarIds: string[];
  search: string; searchResultCount: number; searchTotalCount: number;
  onMembersChange: (ids: string[]) => void; onCalendarsChange: (ids: string[]) => void;
  onSearchChange: (value: string) => void; defaultSaved: boolean; loadingDefault: boolean;
  savingDefault: boolean; onSaveDefault: () => void;
}

const toggle = (ids: string[], id: string) => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id];

export function CalendarFilters(props: CalendarFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { members, calendars, memberIds, calendarIds, search, searchResultCount, searchTotalCount, onMembersChange, onCalendarsChange, onSearchChange, defaultSaved, loadingDefault, savingDefault, onSaveDefault } = props;
  const active = memberIds.length + calendarIds.length > 0 || search.trim().length > 0;
  const reset = () => { onSearchChange(''); onMembersChange([]); onCalendarsChange([]); };
  return (
    <Stack className="fh-calendar-filters" spacing={1}>
      <Stack direction="row" alignItems="center" gap={1} className="fh-calendar-filter-bar">
        <Stack direction="row" gap={0.75} className="fh-calendar-member-chips">
          <Chip label="Alle" color={memberIds.length === 0 ? 'primary' : 'default'} variant={memberIds.length === 0 ? 'filled' : 'outlined'} onClick={() => onMembersChange([])} />
          {members.map(member => <Chip key={member.id} avatar={<MemberAvatar name={member.name} color={member.color} />} label={member.name} color={memberIds.includes(member.id) ? 'primary' : 'default'} variant={memberIds.includes(member.id) ? 'filled' : 'outlined'} onClick={() => onMembersChange(toggle(memberIds, member.id))} />)}
        </Stack>
        <IconButton aria-label="Termine suchen" aria-pressed={searchOpen} onClick={() => setSearchOpen(value => !value)}><SearchRounded /></IconButton>
        <Button className="fh-calendar-filter-toggle" variant={expanded || calendarIds.length > 0 ? 'contained' : 'outlined'} startIcon={<TuneRounded />} onClick={() => setExpanded(value => !value)}>Kalender</Button>
      </Stack>
      <Collapse in={searchOpen || search.trim().length > 0}>
        <CalendarSearchField value={search} resultCount={searchResultCount} totalCount={searchTotalCount} onChange={onSearchChange} />
      </Collapse>
      <Collapse in={expanded || calendarIds.length > 0}>
        <Stack spacing={1} className="fh-calendar-filter-panel">
          <FilterRow label="Kalender">
            <Chip label="Alle" color={calendarIds.length === 0 ? 'primary' : 'default'} variant={calendarIds.length === 0 ? 'filled' : 'outlined'} onClick={() => onCalendarsChange([])} />
            {calendars.map(calendar => <Chip key={calendar.id} label={calendar.name} color={calendarIds.includes(calendar.id) ? 'primary' : 'default'} variant={calendarIds.includes(calendar.id) ? 'filled' : 'outlined'} onClick={() => onCalendarsChange(toggle(calendarIds, calendar.id))} />)}
          </FilterRow>
          <Stack direction="row" justifyContent="flex-end" gap={1} flexWrap="wrap">
            {active && <Button size="small" startIcon={<RestartAltRounded />} onClick={reset}>Zurücksetzen</Button>}
            <Button size="small" variant={defaultSaved ? 'text' : 'outlined'} startIcon={defaultSaved ? <BookmarkAddedRounded /> : <BookmarkAddRounded />} disabled={defaultSaved || loadingDefault || savingDefault} onClick={onSaveDefault}>
              {loadingDefault ? 'Standard wird geladen …' : savingDefault ? 'Wird gespeichert …' : defaultSaved ? 'Aktueller Standard' : 'Als Standard speichern'}
            </Button>
          </Stack>
        </Stack>
      </Collapse>
    </Stack>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} alignItems={{ xs: 'stretch', sm: 'center' }}><Typography variant="overline" className="fh-calendar-filter-label">{label}</Typography><Stack direction="row" gap={0.75} flexWrap="wrap">{children}</Stack></Stack>;
}
