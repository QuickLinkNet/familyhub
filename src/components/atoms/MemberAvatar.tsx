import { Avatar, type AvatarProps } from '@mui/material';
import { resolveMemberColor } from '../../theme/memberPalette';

interface MemberAvatarProps extends Omit<AvatarProps, 'children' | 'color'> {
  name: string;
  color?: string | null;
}

export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function MemberAvatar({ name, color, sx, ...props }: MemberAvatarProps) {
  const resolvedColor = resolveMemberColor({ name, color });
  return <Avatar {...props} sx={[{ bgcolor: resolvedColor }, ...(Array.isArray(sx) ? sx : [sx])]}>{getInitials(name) || '?'}</Avatar>;
}
