import { AddRounded, LinkRounded } from '@mui/icons-material';
import { Box, Button, Skeleton } from '@mui/material';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { useHotkey } from '../../../hooks/useHotkey';
import { AlbumForm } from '../components/AlbumForm';
import { FamilyLinkDialog } from '../components/FamilyLinkDialog';
import { FamilyLinksCard } from '../components/FamilyLinks';
import { LookbackBanner } from '../components/LookbackBanner';
import { YearSection } from '../components/YearSection';
import { allYears, useMemoriesView } from '../hooks/useMemoriesView';
import type { MemoryAlbumShare, MemoryEvent } from '../types/memory';
import { albumsLabel, memoriesLabel } from '../utils/albumText';

export function MemoriesPage() {
  const view = useMemoriesView();
  const navigate = useNavigate();
  const [formOpen, setFormOpen] = useState(false);
  const [sharing, setSharing] = useState<{ link: MemoryAlbumShare | null } | null>(null);
  const { albums, isAdult, lookback } = view;
  const ready = !view.isLoading && !view.isError;
  const filled = ready && albums.length > 0;
  const create = () => { if (isAdult) setFormOpen(true); };
  useHotkey('n', create, ready && !formOpen && !sharing);

  const openNew = (all: MemoryEvent[]) => {
    const added = all.find(album => !albums.some(known => known.id === album.id));
    if (added) navigate(`/memories/${added.id}`, { state: { fromAlbums: true } });
  };
  const sum = filled ? `${albumsLabel(albums.length)} · ${memoriesLabel(view.total)}` : '';
  return (
    <Box className="fh-memories">
      <PageHeading
        eyebrow={sum ? `Familienalbum · ${sum}` : 'Familienalbum'}
        eyebrowMobile={filled ? albumsLabel(albums.length) : 'Familienalbum'}
        title="Wisst ihr"
        accent="noch?"
        menuActions={isAdult && filled ? [{ label: 'Geteilte Links', Icon: LinkRounded, action: () => navigate('/memories/links') }] : undefined}
        actions={<>
          {filled && view.yearOptions.length > 0 && <ChoiceChips className="fh-segment fh-year-filter" label="Jahr" value={view.filter} onChange={view.setFilter} options={view.yearOptions} />}
          {isAdult && filled && <Button className="fh-only-wide fh-share-action" component={Link} to="/memories/links" variant="outlined" startIcon={<LinkRounded />}>Geteilte Links</Button>}
          {isAdult && <Button className="fh-compact-action" variant="contained" aria-label="Neues Album" disabled={!ready} startIcon={<AddRounded />} onClick={create}><span>Neues Album</span></Button>}
        </>}
      />
      {view.isLoading && <><Skeleton className="fh-banner" variant="rounded" /><div className="fh-albums" aria-label="Familienalbum wird geladen">{[0, 1, 2, 3, 4].map(index => <Skeleton key={index} variant="rounded" />)}</div></>}
      {view.isError && <LoadErrorPanel description="Das Familienalbum konnte nicht geladen werden." onRetry={() => void view.refetch()} />}
      {ready && !filled && (
        <StatePanel
          emoji="🖼️"
          title="Hier beginnt euer Album"
          description={isAdult ? 'Legt ein Album an, zum Beispiel für einen Urlaub oder Geburtstag. Danach kann jeder Fotos dazulegen.' : 'Sobald deine Eltern ein Album anlegen, kannst du Fotos dazulegen.'}
          action={isAdult && <Button variant="contained" startIcon={<AddRounded />} onClick={create}>Erstes Album anlegen</Button>}
        />
      )}
      {filled && view.filter === allYears && lookback && (
        <div className={`fh-memories-top${isAdult ? ' has-links' : ''}`}>
          <LookbackBanner lookback={lookback} />
          {isAdult && <FamilyLinksCard links={view.links} onCreate={() => setSharing({ link: null })} onEdit={link => setSharing({ link })} />}
        </div>
      )}
      {filled && view.years.map(({ year, albums: inYear }) => <YearSection key={year} year={year} albums={inYear} />)}
      {formOpen && <AlbumForm onClose={() => setFormOpen(false)} onCreated={openNew} />}
      {sharing && <FamilyLinkDialog key={sharing.link?.id ?? 'new'} albums={albums} link={sharing.link} onClose={() => setSharing(null)} />}
    </Box>
  );
}
