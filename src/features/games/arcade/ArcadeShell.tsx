import { useId, type ReactNode } from 'react';
import { ArrowBackRounded, CloseRounded, MapRounded, PeopleRounded, PersonRounded, StarRounded } from '@mui/icons-material';
import { Dialog } from '@mui/material';
import { Link } from 'react-router-dom';
import './arcade.css';

export function ArcadeShell({ game, demo, title, symbol, team, toggleTeam, children }: {
  game: 'numbers' | 'clouds'; demo: boolean; title: string; symbol: string;
  team?: boolean; toggleTeam?: () => void; children: ReactNode;
}) {
  return <section className="fh-arcade" data-game={game} aria-label={title}>
    <div className="arc-stage">
      <header className="arc-header">
        <Link className="arc-icon" to={demo ? '/games/library-demo' : '/games'} aria-label="Zur Spieleübersicht"><ArrowBackRounded /></Link>
        <h1><span aria-hidden="true">{symbol}</span> {title}</h1>
        {toggleTeam ? <button className="arc-icon" type="button" aria-pressed={team} aria-label="Zu zweit am selben Gerät"
          title={team ? 'Solo spielen' : 'Zu zweit spielen'} onClick={toggleTeam}>{team ? <PeopleRounded /> : <PersonRounded />}</button> : <span className="arc-gap" />}
      </header>
      {children}
    </div>
  </section>;
}

export function ArcadeDialog({ open, onClose, title, icon, className = '', children }: {
  open: boolean; onClose: () => void; title: string; icon?: ReactNode; className?: string; children: ReactNode;
}) {
  const titleId = useId();
  return <Dialog open={open} onClose={onClose} aria-labelledby={titleId} fullWidth maxWidth="xs"
    slotProps={{ paper: { className: `arc-dialog ${className}`, style: { background: 'var(--arc-paper)' } } }}>
    <div className="arc-dialog-head"><h2 id={titleId}>{icon} {title}</h2>
      <button className="arc-icon" type="button" aria-label={`${title} schließen`} onClick={onClose}><CloseRounded /></button>
    </div>
    {children}
  </Dialog>;
}

export function ArcadeMap({ open, onClose, index, total, solved, onChoose }: {
  open: boolean; onClose: () => void; index: number; total: number; solved: readonly number[];
  onChoose: (index: number) => void;
}) {
  return <ArcadeDialog open={open} onClose={onClose} title="Levelkarte" icon={<MapRounded />}>
    <div className="arc-map-grid">
      {Array.from({ length: total }, (_, level) => <button key={level} type="button" className="arc-icon"
        aria-label={`Level ${level + 1}${solved.includes(level) ? ', gelöst' : ''}`}
        aria-current={index === level ? 'step' : undefined} onClick={() => onChoose(level)}>
        {level + 1}{solved.includes(level) && <StarRounded className="arc-mark" aria-hidden="true" />}
      </button>)}
    </div>
  </ArcadeDialog>;
}

export function readArcadeSave(key: string, levels: number) {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (typeof saved === 'object' && saved !== null) {
      const { index, solved, team } = saved as { index?: unknown; solved?: unknown; team?: unknown };
      const valid = (value: unknown): value is number =>
        typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < levels;
      return { index: valid(index) ? index : 0, solved: Array.isArray(solved) ? [...new Set(solved.filter(valid))] : [], team: team === true };
    }
  } catch { /* The game remains playable when storage is disabled. */ }
  return { index: 0, solved: [], team: false };
}

export function saveArcadeProgress(key: string, progress: { index: number; solved: readonly number[]; team: boolean }) {
  try { localStorage.setItem(key, JSON.stringify(progress)); } catch { /* The current session continues. */ }
}
