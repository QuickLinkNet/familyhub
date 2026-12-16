import { LinkRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { useRevokeMemoryAlbumShare } from '../hooks/useMemories';
import type { MemoryAlbumShare } from '../types/memory';
import { activeFirst, albumsLabel, linkValidity } from '../utils/albumText';
import { LinkRow } from './LinkRow';

const linkTitle = (link: MemoryAlbumShare) => (link.scope === 'ALL' ? 'Alle Alben' : link.eventIds.length === 1 ? '1 ausgewähltes Album' : `${link.eventIds.length} ausgewählte Alben`);

function linkNote(link: MemoryAlbumShare) {
  const parts = [link.active && link.hasPin ? 'mit PIN' : '', linkValidity(link), link.active && !link.url ? 'Adresse nicht mehr abrufbar' : ''];
  return parts.filter(Boolean).join(' · ');
}

/** Familienlinks als Zeilen, aktive zuerst. Antippen öffnet „Freigabe ändern“. */
export function FamilyLinkRows({ links, onEdit }: { links: MemoryAlbumShare[]; onEdit: (link: MemoryAlbumShare) => void }) {
  const revoke = useRevokeMemoryAlbumShare();
  return (
    <ul className="fh-link-rows" aria-label="Familienlinks">
      {activeFirst(links).map(link => <LinkRow key={link.id} title={linkTitle(link)} note={linkNote(link)} hasPin={link.hasPin} active={link.active} url={link.url} onOpen={() => onEdit(link)} onEnd={() => revoke.mutateAsync(link.id)} />)}
    </ul>
  );
}

interface FamilyLinksCardProps {
  links: MemoryAlbumShare[];
  onCreate: () => void;
  onEdit: (link: MemoryAlbumShare) => void;
}

/** Neben dem Rückblick: höchstens zwei aktive Links. */
export function FamilyLinksCard({ links, onCreate, onEdit }: FamilyLinksCardProps) {
  const active = links.filter(link => link.active);
  return (
    <div className="fh-family-links">
      <PanelCard title="Für Oma, Opa und Freunde" icon={<LinkRounded />}>
        {active.length
          ? <FamilyLinkRows links={active.slice(0, 2)} onEdit={onEdit} />
          : <p className="fh-form-hint">Ein Link zeigt eure Alben, ganz ohne Anmeldung. Ihr könnt ihn jederzeit beenden.</p>}
        {links.length > active.slice(0, 2).length && <Button size="small" onClick={onCreate}>Alle {links.length} Links ansehen</Button>}
        <Button variant="outlined" startIcon={<LinkRounded />} onClick={onCreate}>Familienlink erstellen</Button>
      </PanelCard>
    </div>
  );
}

export const familyLinkButton = (scope: 'ALL' | 'SELECTED', count: number) => (scope === 'ALL' ? 'Link für alle Alben erstellen' : `Link für ${albumsLabel(count)} erstellen`);
