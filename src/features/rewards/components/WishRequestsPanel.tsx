import { CheckRounded, CloseRounded, HourglassTopRounded, UndoRounded } from '@mui/icons-material';
import { Button, Stack } from '@mui/material';
import { useState } from 'react';
import { Stars } from '../../../components/atoms/Stars';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { PersonRow } from '../../../components/molecules/PersonRow';
import { relativeMoment } from '../../../utils/dates';
import type { WishRequests } from '../hooks/useWishRequests';
import type { RewardRequest } from '../types/reward';
import { DeclineRequestDialog } from './DeclineRequestDialog';

const decidedNote = (request: RewardRequest) => {
  if (request.status === 'APPROVED') return `Genehmigt${request.decidedBy?.name ? ` von ${request.decidedBy.name}` : ''} – viel Spaß!`;
  if (request.status === 'DECLINED') return `Abgelehnt${request.reason ? `: ${request.reason}` : ''}`;
  return `Angefragt ${relativeMoment(request.createdAt)}`;
};

/** Eltern entscheiden offene Wunschanfragen, Kinder sehen ihre eigenen. */
export function WishRequestsPanel({ wishes, isAdult }: { wishes: WishRequests; isAdult: boolean }) {
  const [declining, setDeclining] = useState<RewardRequest | null>(null);
  if (!wishes.visible.length) return null;
  const decline = async (reason: string) => {
    if (declining && await wishes.decline(declining, reason)) setDeclining(null);
  };
  return (
    <div className="fh-wish-requests">
      <PanelCard title={isAdult ? 'Offene Wunschanfragen' : 'Meine Anfragen'} icon={<HourglassTopRounded />}>
        <div className="fh-person-rows" role="list">
          {wishes.visible.map(request => (
            <PersonRow
              key={request.id}
              person={request.member}
              title={`${request.reward.icon} ${request.reward.title}`}
              note={isAdult ? `${request.member.name} · ${decidedNote(request)}` : decidedNote(request)}
              end={request.status === 'PENDING' && (isAdult ? (
                <Stack direction="row" gap={1} alignItems="center">
                  <Stars value={request.reward.costPoints} />
                  <Button size="small" color="error" startIcon={<CloseRounded />} disabled={wishes.busy} onClick={() => setDeclining(request)}>Ablehnen</Button>
                  <Button size="small" variant="contained" startIcon={<CheckRounded />} disabled={wishes.busy} onClick={() => void wishes.approve(request)}>Genehmigen</Button>
                </Stack>
              ) : (
                <Button size="small" startIcon={<UndoRounded />} disabled={wishes.busy} onClick={() => void wishes.withdraw(request)}>Zurückziehen</Button>
              ))}
            />
          ))}
        </div>
      </PanelCard>
      {declining && <DeclineRequestDialog request={declining} pending={wishes.busy} onDecline={reason => void decline(reason)} onClose={() => setDeclining(null)} />}
    </div>
  );
}
