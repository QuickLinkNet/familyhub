import { GroupRounded, SubscriptionsOutlined, TuneRounded, VpnKeyOutlined } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { useState } from 'react';
import { ActionMenu } from '../../../components/organisms/ActionMenu';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import { DuoDialog } from './DuoChoice';
import { SourceDialog } from './SourceDialog';
import { SubscriptionDialog } from './SubscriptionDialog';

/** Einstellungen des Heimkinos: Abos, Filmdatenbank und wem es gehört. */
export function CinemaMenu() {
  const { overview } = useCinemaRoom();
  const { connected, canSetUp, candidates } = overview;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [dialog, setDialog] = useState<'source' | 'subscriptions' | 'duo' | null>(null);
  const close = () => setDialog(null);
  if (!connected && !canSetUp) return null;
  return (
    <>
      <IconButton className="fh-cinema-gear" aria-label="Heimkino einstellen" aria-haspopup="menu" onClick={event => setAnchor(event.currentTarget)}><TuneRounded /></IconButton>
      <ActionMenu
        anchor={anchor}
        eyebrow="Heimkino"
        title="Einstellen"
        onClose={() => setAnchor(null)}
        actions={[
          { label: 'Eure Abos', Icon: SubscriptionsOutlined, visible: connected, action: () => setDialog('subscriptions') },
          { label: 'Filmdatenbank', Icon: VpnKeyOutlined, visible: canSetUp, action: () => setDialog('source') },
          { label: 'Wem gehört das Heimkino?', Icon: GroupRounded, visible: canSetUp && candidates.length > 0, action: () => setDialog('duo') },
        ]}
      />
      {dialog === 'source' && <SourceDialog onClose={close} />}
      {dialog === 'subscriptions' && <SubscriptionDialog onClose={close} />}
      {dialog === 'duo' && <DuoDialog overview={overview} onClose={close} />}
    </>
  );
}
