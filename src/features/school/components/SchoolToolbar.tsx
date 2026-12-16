import { ArrowBackIosNewRounded, ArrowForwardIosRounded, TodayRounded } from '@mui/icons-material';
import { Button, IconButton, Stack, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { resolveMemberColor } from '../../../theme/memberPalette';
import type { FamilyMember } from '../../family/types/familyMember';

interface Props {
  members: FamilyMember[];
  memberId: string;
  label: string;
  currentUserId?: string;
  openCountByMember: Record<string, number>;
  onMember: (id: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function SchoolToolbar({ members, memberId, label, currentUserId, openCountByMember, onMember, onPrevious, onNext, onToday }: Props) {
  return <section className="fh-school-toolbar" aria-label="Schulwoche auswählen">
    <Stack className="fh-school-students" direction="row" gap={1} role="radiogroup" aria-label="Kind auswählen">
      {members.map(member => <button className={`fh-school-student${member.id === memberId ? ' is-selected' : ''}`} key={member.id} type="button" onClick={() => onMember(member.id)} aria-pressed={member.id === memberId}>
        <MemberAvatar name={member.name} color={resolveMemberColor(member)} sx={{ width: 32, height: 32, fontSize: 13 }} /><span>{member.name}{member.id === currentUserId && ' (ich)'}</span>{openCountByMember[member.id] > 0 && <strong>{openCountByMember[member.id]}</strong>}
      </button>)}
    </Stack>
    <Stack className="fh-school-week-nav" direction="row" alignItems="center" justifyContent="space-between" gap={1}>
      <IconButton aria-label="Vorherige Woche" onClick={onPrevious}><ArrowBackIosNewRounded /></IconButton>
      <Stack alignItems="center" gap={0.25}><Typography className="fh-school-week-label">{label}</Typography><Button size="small" startIcon={<TodayRounded />} onClick={onToday}>Diese Woche</Button></Stack>
      <IconButton aria-label="Nächste Woche" onClick={onNext}><ArrowForwardIosRounded /></IconButton>
    </Stack>
  </section>;
}
