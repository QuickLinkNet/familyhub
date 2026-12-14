import type { KeyboardEvent, CSSProperties } from 'react';
import { CheckRounded, ComputerOutlined, FavoriteBorderRounded, StarBorderRounded } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { resolveMemberColor } from '../../../theme/memberPalette';
import type { AuthProfile, AuthRole } from '../types/auth';

const roleLabels: Record<AuthRole, string> = { ADMIN: 'Admin', PARENT: 'Elternteil', CHILD: 'Kind' };
const roleIcons: Record<AuthRole, typeof ComputerOutlined> = { ADMIN: ComputerOutlined, PARENT: FavoriteBorderRounded, CHILD: StarBorderRounded };

interface ProfileCardProps {
  profile: AuthProfile;
  selected: boolean;
  side?: boolean;
  disabled?: boolean;
  tabIndex?: number;
  onSelect: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

export function ProfileCard({ profile, selected, side = false, disabled = false, tabIndex = 0, onSelect, onKeyDown }: ProfileCardProps) {
  const RoleIcon = roleIcons[profile.role];
  const resolvedColor = resolveMemberColor(profile);
  const style = { '--fh-profile-color': resolvedColor } as CSSProperties;
  return <Box component="button" type="button" className={`fh-login-profile ${selected ? 'is-selected' : ''} ${side ? 'is-side' : ''}`} role="radio" aria-checked={selected} aria-label={`${profile.name}, ${roleLabels[profile.role]}`} title={roleLabels[profile.role]} tabIndex={tabIndex} onClick={onSelect} onKeyDown={onKeyDown} disabled={disabled} style={style}>
    <Box className="fh-login-check" aria-hidden="true"><CheckRounded /></Box>
    <MemberAvatar className="fh-login-avatar" name={profile.name} color={resolvedColor} sx={{ bgcolor: 'transparent' }} aria-hidden="true" />
    <Typography className="fh-login-profile-name" component="span" noWrap>{profile.name}</Typography>
    <Box className="fh-login-role" aria-hidden="true"><RoleIcon /></Box>
  </Box>;
}

export function ProfileSkeleton() {
  return <Box className="fh-login-profile fh-login-skeleton" aria-hidden="true"><Box className="fh-login-skeleton-avatar" /><Box className="fh-login-skeleton-line" /><Box className="fh-login-skeleton-role" /></Box>;
}
