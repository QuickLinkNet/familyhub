import { Button, Portal } from '@mui/material';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Course } from '../play/open';
import type { Referee } from '../play/referee';
import './golf.css';

interface CourseViewProps {
  /** Bleibt über die ganze Runde dasselbe Objekt. */
  referee: Referee;
  /** Hinweis über dem Bild, zum Beispiel ohne Netz. */
  notice?: string | null;
  onBack: () => void;
  /** Alle Bälle sind fertig. Baut sich die Bahn danach neu auf, kommt die Meldung noch einmal. */
  onEnded: () => void;
  /** Liegt über der Bahn, etwa das Ergebnis. */
  children?: ReactNode;
}

/**
 * Bildschirmfüllende Leinwand für die 3D-Bahn. Die Bahn wird erst hier geladen, die Lobby davor ist sofort da. Geht der
 * Grafik-Kontext verloren (Tablet-Grafik-Reset), baut sie sich neu auf und spielt an derselben Stelle weiter.
 */
export function CourseView({ referee, notice, onBack, onEnded, children }: CourseViewProps) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  // Neueste Werte, ohne die Bahn neu zu bauen
  const latest = useRef({ onBack, onEnded });
  useEffect(() => { latest.current = { onBack, onEnded }; });
  const [generation, setGeneration] = useState(0);
  const [state, setState] = useState<'loading' | 'ready' | 'broken'>('loading');

  useEffect(() => {
    if (!host) return undefined;
    const off = new AbortController(), { signal } = off;
    let course: Course | null = null, retry: number | undefined;
    void import('../play/open').then(({ openCourse }) => openCourse(host, referee, signal, { onBack: () => latest.current.onBack(), onEnded: () => latest.current.onEnded() })).then(opened => {
      if (signal.aborted) opened.dispose();
      else { course = opened; setState('ready'); }
    }, (error: unknown) => {
      if (signal.aborted) return;
      console.error(error);
      setState('broken');
    });
    // Das Ereignis steigt nicht auf, deshalb schon beim Hinabsteigen abfangen
    host.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      setState('loading');
      retry = window.setTimeout(() => setGeneration(current => current + 1), 400);
    }, { capture: true, signal });
    return () => { off.abort(); window.clearTimeout(retry); course?.dispose(); };
  }, [host, referee, generation]);

  // Die Seite darunter bleibt stehen, ist aber weder zu ertasten noch mit der Tastatur zu erreichen
  useEffect(() => {
    const page = document.getElementById('root');
    page?.setAttribute('inert', '');
    return () => page?.removeAttribute('inert');
  }, []);

  return (
    <Portal>
      <div ref={setHost} className="golf-course" role="region" aria-label="Golfbahn Mühlenbucht">
        {notice && <p className="golf-notice" role="status">{notice}</p>}
        {state === 'loading' && (
          <div className="golf-wait" role="status">
            <i className="golf-hop" /><i className="golf-hop-shadow" />
            <span>Die Insel wird aufgebaut …</span>
          </div>
        )}
        {state === 'broken' && (
          <div className="golf-wait" role="alert">
            <span>Die 3D-Bahn lässt sich auf diesem Gerät gerade nicht laden.</span>
            <Button variant="contained" onClick={() => { setState('loading'); setGeneration(current => current + 1); }}>Nochmal versuchen</Button>
            <Button onClick={onBack}>Zurück</Button>
          </div>
        )}
        {children}
      </div>
    </Portal>
  );
}
