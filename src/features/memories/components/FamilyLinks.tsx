import { ChevronRightRounded, LinkRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { useRevokeMemoryAlbumShare } from '../hooks/useShareLinks';
import type { MemoryAlbumShare } from '../types/memory';
import { linkValidity } from '../utils/albumText';
import { LinkRow } from './LinkRow';

const linkTitle = (link: MemoryAlbumShare) => (link.scope === 'ALL' ? 'Alle Alben' : link.eventIds.length === 1 ? '1 ausgewähltes Album' : `${link.eventIds.length} ausgewählte Alben`);
const linkNote = (link: MemoryAlbumShare) => [link.hasPin && 'mit PIN', linkValidity(link), !link.url && 'Adresse nicht mehr abrufbar'].filter(Boolean).join(' · ');

interface FamilyLinksCardProps {
  links: MemoryAlbumShare[];
  onCreate: () => void;
  onEdit: (link: MemoryAlbumShare) => void;
}

/** Neben dem Rückblick: höchstens zwei aktive Familienlinks. Alles Weitere steht unter „Geteilte Links“. */
export function FamilyLinksCard({ links, onCreate, onEdit }: FamilyLinksCardProps) {
  const revoke = useRevokeMemoryAlbumShare();
  const active = links.filter(link => link.active).slice(0, 2);
  return (
    <div className="fh-family-links">
      <PanelCard title="Für Oma, Opa und Freunde" icon={<LinkRounded />} action={<Link to="/memories/links">Alle Links <ChevronRightRounded /></Link>}>
        {active.length ? (
          <ul className="fh-link-rows" aria-label="Familienlinks">
            {active.map(link => <LinkRow key={link.id} title={linkTitle(link)} note={linkNote(link)} link={link} onOpen={() => onEdit(link)} onEnd={() => revoke.mutateAsync(link.id)} />)}
          </ul>
        ) : <p className="fh-form-hint">Ein Link zeigt eure Alben, ganz ohne Anmeldung. Ihr könnt ihn jederzeit beenden.</p>}
        <Button variant="outlined" startIcon={<LinkRounded />} onClick={onCreate}>Familienlink erstellen</Button>
      </PanelCard>
    </div>
  );
}
