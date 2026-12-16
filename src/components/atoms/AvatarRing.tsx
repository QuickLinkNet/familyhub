import { Box } from '@mui/material';
import type { CSSProperties } from 'react';
import { resolveMemberColor } from '../../theme/memberPalette';
import { MemberAvatar } from './MemberAvatar';

interface AvatarRingProps {
  person: { name: string; color?: string | null };
  completed: number;
  total: number;
  size?: number;
}

/** Avatar im Fortschrittsring. */
export function AvatarRing({ person, completed, total, size = 48 }: AvatarRingProps) {
  const style = {
    '--ring-progress': `${total ? Math.min(100, (completed / total) * 100) : 0}%`,
    '--ring-color': resolveMemberColor(person),
    width: size,
    height: size,
  } as CSSProperties;
  return (
    <Box className="fh-avatar-ring" role="img" aria-label={`${person.name}: ${completed} von ${total} geschafft`} style={style}>
      <MemberAvatar name={person.name} color={person.color} sx={{ width: '80%', height: '80%', fontSize: size * 0.34 }} />
    </Box>
  );
}
