import type { CSSProperties, ReactNode } from 'react';
import { ArrowBackRounded, PauseRounded, ScreenRotationRounded, StarBorderRounded, VolumeUpRounded } from '@mui/icons-material';
import { safariAssets, spriteUrl, type Point } from './safariData';

export function pointStyle(point: Point, size?: number): CSSProperties {
  return { left: `${point.x}%`, top: `${point.y}%`, ...(size === undefined ? {} : { width: `${size}%` }) };
}

export function SafariStar({ earned = true }: { earned?: boolean }) {
  return earned ? <img className="safari-star" src={spriteUrl('star')} alt="" draggable={false} /> : <StarBorderRounded className="safari-star safari-star-empty" aria-hidden="true" />;
}

interface FrameProps {
  scene: string;
  stars: number;
  onBack: () => void;
  onSpeak: () => void;
  mission?: { current: number; total: number };
  children: ReactNode;
  pause?: boolean;
}

export function SafariFrame({ scene, stars, onBack, onSpeak, mission, children, pause }: FrameProps) {
  return <div className="safari-viewport">
    <div className="safari-ambient" style={{ backgroundImage: `url("${safariAssets}${scene}.webp")` }} aria-hidden="true" />
    <div className="safari-stage" style={{ backgroundImage: `url("${safariAssets}${scene}.webp")` }}>
      <button className="safari-round safari-back" type="button" onClick={onBack} aria-label={pause ? 'Pause' : 'Zurück'}>
        {pause ? <PauseRounded /> : <ArrowBackRounded />}
      </button>
      {mission && <div className="safari-dots" aria-label={`Aufgabe ${mission.current + 1} von ${mission.total}`}>
        {Array.from({ length: mission.total }, (_, i) => <span key={i} className={i <= mission.current ? 'is-lit' : ''} />)}
      </div>}
      <div className="safari-counter" aria-label={`${stars} von 8 Sternen`}><SafariStar /><strong>{stars}/8</strong></div>
      {children}
      <button className="safari-round safari-speaker" type="button" onClick={onSpeak} aria-label="Kito noch einmal hören"><VolumeUpRounded /></button>
    </div>
    <div className="safari-rotate"><ScreenRotationRounded aria-hidden="true" /><span>Drehe das Tablet für das große Abenteuer.</span></div>
  </div>;
}
