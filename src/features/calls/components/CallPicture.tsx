import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { callPhotoUrl } from '../api/callsApi';
import type { CallPerson } from '../types/call';

/** Bild der Person, ohne Bild ihr Buchstabe in ihrer Farbe. */
export function CallPicture({ person }: { person: CallPerson }) {
  return <MemberAvatar className="fh-call-picture" name={person.name} color={person.color} src={callPhotoUrl(person) ?? undefined} />;
}
