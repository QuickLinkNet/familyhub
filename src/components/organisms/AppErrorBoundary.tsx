import { Component, type ErrorInfo, type ReactNode } from 'react';
import { SportsEsportsRounded, ReplayRounded } from '@mui/icons-material';
import { Button, Stack } from '@mui/material';
import { DoorTitle } from '../atoms/DoorTitle';
import { DoorCard } from '../templates/DoorPage';
import { FamilyHouse } from './FamilyHouse';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  error: Error | null;
}

export function isChunkLoadError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /failed to fetch dynamically imported module|importing a module script failed|loading chunk|chunkloaderror/i.test(message);
}

export async function clearStaleAppCache() {
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map(registration => registration.unregister()));
  }

  if ('caches' in window) {
    const cacheNames = await window.caches.keys();
    await Promise.all(cacheNames
      .filter(name => /workbox|familyhub|vite-pwa/i.test(name))
      .map(name => window.caches.delete(name)));
  }
}

export function AppErrorView({ error }: { error: unknown }) {
  const chunkError = isChunkLoadError(error);

  const refreshApp = async () => {
    if (chunkError) {
      try {
        await clearStaleAppCache();
      } catch {
        // Ein normaler Reload bleibt auch bei blockierter Cache-API möglich.
      }
    }
    window.location.reload();
  };

  return (
    <DoorCard guest>
      <FamilyHouse members={[]} className="is-small" />
      <DoorTitle accent={chunkError ? 'frisch laden.' : 'noch einmal.'}>Wir müssen kurz</DoorTitle>
      <p className="fh-door-lead" role="alert">
        {chunkError
          ? 'Auf diesem Gerät war noch eine unvollständige App-Version gespeichert. Einmal aktualisieren, dann ist FamilyHub wieder startklar.'
          : 'Diese Ansicht konnte gerade nicht geöffnet werden. Bitte versuche es noch einmal.'}
      </p>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} justifyContent="center" sx={{ width: '100%' }}>
        <Button className="fh-door-cta" variant="contained" startIcon={<ReplayRounded />} onClick={() => void refreshApp()}>
          App aktualisieren
        </Button>
        <Button component="a" href="/games" variant="outlined" startIcon={<SportsEsportsRounded />}>
          Spiele öffnen
        </Button>
      </Stack>
    </DoorCard>
  );
}

/** Fängt kaputte Lazy-Chunk-Versionen ab und bietet eine sichere Aktualisierung an. */
export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
    return { error: error instanceof Error ? error : new Error('Unbekannter Anwendungsfehler') };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('FamilyHub konnte eine Ansicht nicht öffnen.', error, errorInfo);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return <AppErrorView error={this.state.error} />;
  }
}
