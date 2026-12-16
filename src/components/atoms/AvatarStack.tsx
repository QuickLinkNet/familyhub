import { Stack } from '@mui/material';
import { MemberAvatar } from './MemberAvatar';

interface AvatarStackProps {
  people: { id: string; name: string; color?: string | null }[];
  size?: number;
  max?: number;
}

/** Überlappende Personen-Avatare, der Rest als „+2“. */
export function AvatarStack({ people, size = 32, max = 5 }: AvatarStackProps) {
  if (!people.length) return null;
  const rest = people.length - max;
  return (
    <Stack className="fh-avatar-stack" direction="row" role="img" aria-label={people.map(person => person.name).join(', ')}>
      {people.slice(0, max).map(person => <MemberAvatar key={person.id} name={person.name} color={person.color} sx={{ width: size, height: size, fontSize: size * 0.4 }} />)}
      {rest > 0 && <span className="fh-avatar-rest" style={{ width: size, height: size }}>+{rest}</span>}
    </Stack>
  );
}
