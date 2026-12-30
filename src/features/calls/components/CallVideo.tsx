import { useEffect, useRef, useState } from 'react';

interface CallVideoProps {
  stream: MediaStream;
  className: string;
  /** Das eigene Bild: ohne Ton, sonst pfeift es. */
  isOwn?: boolean;
  mirrored?: boolean;
  /** Der Ton läuft weiter. */
  hidden?: boolean;
}

/** Bild und Ton einer Leitung. */
export function CallVideo({ stream, className, isOwn = false, mirrored = false, hidden = false }: CallVideoProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [isWide, setIsWide] = useState(true);
  useEffect(() => {
    const element = video.current;
    if (!element) return undefined;
    element.srcObject = stream;
    const play = () => { element.play().catch(() => undefined); };
    play();
    // Schaltet jemand die Kamera erst später an, kommt das Bild in dieselbe Leitung.
    stream.addEventListener('addtrack', play);
    return () => { stream.removeEventListener('addtrack', play); element.srcObject = null; };
  }, [stream]);
  return <video ref={video} className={`${className} ${isWide ? 'is-wide' : 'is-tall'}${mirrored ? ' is-mirrored' : ''}${hidden ? ' is-hidden' : ''}`} muted={isOwn} playsInline autoPlay aria-hidden="true" onResize={({ currentTarget }) => setIsWide(currentTarget.videoWidth >= currentTarget.videoHeight)} />;
}
