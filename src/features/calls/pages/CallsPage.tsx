import { AddPhotoAlternateOutlined, CheckRounded } from '@mui/icons-material';
import { Box, Button, Skeleton } from '@mui/material';
import { useEffect, useState } from 'react';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { CallPeople } from '../components/CallPeople';
import { CallProfileDialog } from '../components/CallProfileDialog';
import { ClosedAppHint } from '../components/ClosedAppHint';
import { MicrophoneHint } from '../components/MicrophoneHint';
import { RecentCalls } from '../components/RecentCalls';
import { useCallState } from '../hooks/useCallCenter';
import { useCallPeople, useRecentCalls } from '../hooks/useCallPeople';
import type { CallPerson } from '../types/call';

/** Anrufe von App zu App (Spec 31). Erwachsene pflegen hier auch die Bilder. */
export function CallsPage() {
  const { isAdult } = useCurrentUser();
  const people = useCallPeople();
  const recent = useRecentCalls();
  const { phase } = useCallState();
  const [isEditing, setIsEditing] = useState(false);
  const [person, setPerson] = useState<CallPerson | null>(null);
  const { refetch } = recent;
  // Nach dem Auflegen steht der Anruf schon in der Liste.
  useEffect(() => { if (phase === 'idle') void refetch(); }, [phase, refetch]);
  return (
    <Box className="fh-calls">
      <PageHeading
        eyebrow="Anrufen"
        title={isEditing ? 'Bilder' : 'Wen rufst du'}
        accent={isEditing ? 'ändern' : 'an?'}
        actions={isAdult && Boolean(people.data?.length) && <Button className="fh-compact-action" variant="outlined" startIcon={isEditing ? <CheckRounded /> : <AddPhotoAlternateOutlined />} aria-label={isEditing ? 'Fertig' : 'Bilder ändern'} onClick={() => setIsEditing(value => !value)}><span>{isEditing ? 'Fertig' : 'Bilder ändern'}</span></Button>}
      />
      {people.isError && <LoadErrorPanel description="Die Familie konnte nicht geladen werden." onRetry={() => void people.refetch()} />}
      {people.isLoading && <Skeleton variant="rounded" height={260} aria-label="Familie wird geladen" />}
      {people.data?.length === 0 && <StatePanel emoji="📞" title="Hier ist noch niemand" description="Sobald die Familie mehr Profile hat, könnt ihr euch anrufen." />}
      {Boolean(people.data?.length) && <section className="fh-glass fh-call-board" aria-label="Personen"><CallPeople people={people.data ?? []} onEdit={isEditing ? setPerson : undefined} /></section>}
      {isAdult && <MicrophoneHint />}
      <ClosedAppHint />
      <RecentCalls calls={recent.data ?? []} />
      {person && <CallProfileDialog key={person.id} person={person} onClose={() => setPerson(null)} />}
    </Box>
  );
}
