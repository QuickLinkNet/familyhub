import { Button, Typography } from '@mui/material';
import { useState } from 'react';
import { CountedField } from '../../../components/molecules/CountedField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import type { RewardRequest } from '../types/reward';

interface DeclineRequestDialogProps {
  request: RewardRequest;
  pending: boolean;
  onDecline: (reason: string) => void;
  onClose: () => void;
}

/** Ablehnen mit optionaler, kurzer Begründung für das Kind. */
export function DeclineRequestDialog({ request, pending, onDecline, onClose }: DeclineRequestDialogProps) {
  const [reason, setReason] = useState('');
  return (
    <ResponsiveDialog
      open
      width={480}
      eyebrow="Wunschanfrage"
      symbol={{ icon: request.reward.icon }}
      title={`„${request.reward.title}“ ablehnen?`}
      onClose={pending ? () => undefined : onClose}
      onSubmit={() => onDecline(reason)}
      actions={<>
        <Button onClick={onClose} disabled={pending}>Abbrechen</Button>
        <Button variant="contained" color="error" type="submit" disabled={pending}>Ablehnen</Button>
      </>}
    >
      <Typography color="text.secondary" fontWeight={600}>{request.member.name} behält alle Sterne und kann später neu anfragen.</Typography>
      <CountedField id="decline-reason" label="Kurze Begründung" optional autoFocus maxLength={160} value={reason} onChange={setReason} placeholder="z. B. Lieber am Wochenende" />
    </ResponsiveDialog>
  );
}
