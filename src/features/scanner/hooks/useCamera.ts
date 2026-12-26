import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraState = 'starting' | 'live' | 'denied' | 'missing';
/** Licht und Schärfe kennen die Typen von TypeScript noch nicht. */
type CameraAbilities = MediaTrackCapabilities & { torch?: boolean; focusMode?: string[] };

const wanted: MediaStreamConstraints = { audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } };
const isRefused = (cause: unknown) => cause instanceof DOMException && ['NotAllowedError', 'SecurityError'].includes(cause.name);

/** Rückkamera für die Dauer der Ansicht. Beim Verlassen geht sie aus. */
export function useCamera() {
  const video = useRef<HTMLVideoElement>(null);
  const track = useRef<MediaStreamTrack | null>(null);
  const [state, setState] = useState<CameraState>('starting');
  const [light, setLight] = useState<{ available: boolean; on: boolean }>({ available: false, on: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let left = false;
    let stream: MediaStream | null = null;
    const stop = () => { stream?.getTracks().forEach(part => part.stop()); stream = null; track.current = null; };
    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) { setState('missing'); return; }
      setState('starting');
      try {
        const opened = await navigator.mediaDevices.getUserMedia(wanted);
        if (left || document.hidden) { opened.getTracks().forEach(part => part.stop()); return; }
        stop();
        stream = opened;
        const [camera] = opened.getVideoTracks();
        track.current = camera;
        const can: CameraAbilities | undefined = camera.getCapabilities?.();
        if (can?.focusMode?.includes('continuous')) void camera.applyConstraints({ advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet] }).catch(() => undefined);
        setLight({ available: can?.torch === true, on: false });
        if (video.current) { video.current.srcObject = opened; await video.current.play().catch(() => undefined); }
        setState('live');
      } catch (cause) { if (!left) setState(isRefused(cause) ? 'denied' : 'missing'); }
    };
    // Im Hintergrund braucht niemand die Kamera, und iPhones frieren das Bild dort ein.
    const onVisibility = () => { if (document.hidden) stop(); else if (!stream) void start(); };
    void start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => { left = true; document.removeEventListener('visibilitychange', onVisibility); stop(); };
  }, [attempt]);

  const toggleLight = useCallback(async () => {
    const on = !light.on;
    try { await track.current?.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] }); setLight(current => ({ ...current, on })); }
    catch { setLight({ available: false, on: false }); }
  }, [light.on]);

  return { video, state, light, toggleLight, retry: () => setAttempt(count => count + 1) };
}
