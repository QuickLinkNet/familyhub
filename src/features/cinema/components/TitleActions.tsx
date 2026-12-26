import { CheckRounded, ConfirmationNumberOutlined, DeleteOutlineRounded, MoreHorizRounded, ReplayRounded, VisibilityOffOutlined } from '@mui/icons-material';
import { Button, IconButton } from '@mui/material';
import { useState } from 'react';
import { ActionMenu } from '../../../components/organisms/ActionMenu';
import { useSetStatus } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle, TitleStatus } from '../types/cinema';

/** Was man mit einem Titel tun kann: schauen, abhaken, zurücklegen, entfernen. */
export function TitleActions({ title }: { title: CinemaTitle }) {
  const { open, run, removeTitle } = useCinemaRoom();
  const status = useSetStatus();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const setTo = (next: TitleStatus, success: string) => void run(() => status.mutateAsync({ id: title.id, status: next }), { success, failure: 'Das hat nicht geklappt.' });
  return (
    <>
      {title.status !== 'seen' && <>
        <Button className="fh-only-wide" startIcon={<CheckRounded />} onClick={() => open({ kind: 'rate', titleId: title.id })}>Gesehen</Button>
        <Button variant="contained" className="fh-cinema-night" startIcon={<ConfirmationNumberOutlined />} onClick={() => open({ kind: 'plan', titleId: title.id })}>Heute Abend schauen</Button>
      </>}
      <IconButton aria-label="Weitere Aktionen" aria-haspopup="menu" onClick={event => setAnchor(event.currentTarget)}><MoreHorizRounded /></IconButton>
      <ActionMenu
        anchor={anchor}
        eyebrow="Heimkino"
        title={title.title}
        onClose={() => setAnchor(null)}
        actions={[
          { label: 'Gesehen, Note geben', Icon: CheckRounded, visible: title.status !== 'seen', action: () => open({ kind: 'rate', titleId: title.id }) },
          { label: 'Gesehen, ohne Note', Icon: VisibilityOffOutlined, visible: title.status !== 'seen', action: () => setTo('seen', 'Abgehakt.') },
          { label: 'Zurück auf die Merkliste', Icon: ReplayRounded, visible: title.status !== 'wish', action: () => setTo('wish', 'Steht wieder auf der Merkliste.') },
          { label: 'Von der Liste nehmen', Icon: DeleteOutlineRounded, danger: true, action: () => removeTitle(title) },
        ]}
      />
    </>
  );
}
