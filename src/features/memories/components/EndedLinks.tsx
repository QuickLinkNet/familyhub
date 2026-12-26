import { HistoryRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { linkValidity } from '../utils/albumText';
import type { SharedLink } from '../utils/sharedLinks';
import { LinkRow } from './LinkRow';

const shown = 4;

interface EndedLinksProps {
  entries: SharedLink[];
  onRenew: (entry: SharedLink) => void;
  onEnd: (entry: SharedLink) => Promise<unknown>;
}

/** Was nicht mehr gilt. Abgelaufene Links lassen sich mit derselben Adresse verlängern, beendete nicht. */
export function EndedLinks({ entries, onRenew, onEnd }: EndedLinksProps) {
  const [all, setAll] = useState(false);
  const visible = all ? entries : entries.slice(0, shown);
  return (
    <PanelCard title="Abgelaufen und beendet" icon={<HistoryRounded />}>
      <ul className="fh-link-rows">
        {visible.map(entry => <LinkRow key={entry.link.id} title={entry.title} note={linkValidity(entry.link)} link={entry.link} onOpen={() => onRenew(entry)} onEnd={() => onEnd(entry)} />)}
      </ul>
      {visible.length < entries.length && <Button onClick={() => setAll(true)}>Alle {entries.length} ansehen</Button>}
    </PanelCard>
  );
}
