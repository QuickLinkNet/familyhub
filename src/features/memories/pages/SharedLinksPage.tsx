import { AddRounded } from '@mui/icons-material';
import { Box, Button, Skeleton } from '@mui/material';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { BackLink } from '../../../components/atoms/BackLink';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { useHotkey } from '../../../hooks/useHotkey';
import { AlbumLinkDialog } from '../components/AlbumLinkDialog';
import { EndedLinks } from '../components/EndedLinks';
import { FamilyLinkDialog } from '../components/FamilyLinkDialog';
import { SharedLinkCard } from '../components/SharedLinkCard';
import { useSharedLinks } from '../hooks/useSharedLinks';
import type { SharedLink } from '../utils/sharedLinks';

/** Alle geteilten Links an einem Ort: kopieren, ändern, verlängern, beenden. */
export function SharedLinksPage() {
  const { isAdult, isLoading, isError, refetch, albums, active, ended, end } = useSharedLinks();
  const [dialog, setDialog] = useState<SharedLink | 'new' | null>(null);
  const ready = !isLoading && !isError;
  const close = () => setDialog(null);
  const create = () => setDialog('new');
  useHotkey('n', create, isAdult && ready && albums.length > 0 && !dialog);
  if (!isAdult) return <Navigate to="/memories" replace />;

  const count = !ready ? '' : active.length ? ` · ${active.length} aktiv` : '';
  return (
    <Box className="fh-shared-links">
      <BackLink to="/memories">Alle Alben</BackLink>
      <PageHeading
        eyebrow={`Geteilte Links${count}`}
        title="Wer schaut"
        accent="mit?"
        actions={ready && albums.length > 0 && <Button className="fh-compact-action" variant="contained" aria-label="Neuer Link" startIcon={<AddRounded />} onClick={create}><span>Neuer Link</span></Button>}
      />
      {isLoading && <div className="fh-share-cards" aria-label="Geteilte Links werden geladen">{[0, 1, 2].map(index => <Skeleton key={index} variant="rounded" height={250} />)}</div>}
      {isError && <LoadErrorPanel description="Die geteilten Links konnten nicht geladen werden." onRetry={() => void refetch()} />}
      {ready && !active.length && (
        <StatePanel
          emoji="💌"
          title={ended.length ? 'Gerade ist nichts geteilt' : 'Noch nichts geteilt'}
          description="Ein Link zeigt Oma, Opa oder Freunden eure Alben, ganz ohne Anmeldung. Ihr könnt ihn jederzeit beenden."
          action={albums.length > 0 && <Button variant="contained" startIcon={<AddRounded />} onClick={create}>Link erstellen</Button>}
        />
      )}
      {ready && active.length > 0 && (
        <ul className="fh-share-cards" aria-label="Aktive Links">
          {active.map(entry => <SharedLinkCard key={entry.link.id} entry={entry} onEdit={() => setDialog(entry)} onEnd={() => end(entry)} />)}
        </ul>
      )}
      {ready && ended.length > 0 && <EndedLinks entries={ended} onRenew={setDialog} onEnd={end} />}
      {dialog === 'new' && <FamilyLinkDialog albums={albums} link={null} onClose={close} />}
      {dialog && dialog !== 'new' && (dialog.kind === 'family'
        ? <FamilyLinkDialog albums={albums} link={dialog.link} onClose={close} />
        : <AlbumLinkDialog album={dialog.album} link={dialog.link} onClose={close} />)}
    </Box>
  );
}
