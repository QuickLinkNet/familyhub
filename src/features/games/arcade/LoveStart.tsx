import { ArrowForwardRounded, RestartAltRounded } from '@mui/icons-material';
import { LoveCouples, LoveHearts } from './LoveCouples';
import { couplesLeft, isLoveDone, loveKey, loveSizeNames, loveSizes, loveTargets, type LoveSize } from './loveNumbers';
import type { LovePlay } from './useLoveGame';

const sizeLabels: Record<LoveSize, string> = { small: 'Klein', medium: 'Mittel', large: 'Groß' };

/** Zielzahl und Feldgröße. Jedes Feld merkt sich sein angefangenes Spiel und die meisten Herzen. */
export function LoveStart({ play, onPlay }: { play: LovePlay; onPlay: () => void }) {
  const { save, game } = play;
  const running = game && !isLoveDone(game) ? game : null;
  return <div className="love-start">
    <h2 id="love-target">Welche Zahl ist verliebt?</h2>
    <div className="love-targets" role="group" aria-labelledby="love-target">
      {loveTargets.map(target => <button key={target} type="button" className="number-tile" data-value={target} data-selected={save.target === target}
        aria-pressed={save.target === target} onClick={() => play.choose({ target })}>
        <strong>{target}</strong><LoveHearts count={save.hearts[loveKey(target, save.size)] ?? 0} />
      </button>)}
    </div>
    <LoveCouples target={save.target} />
    <h2 id="love-size">Wie groß?</h2>
    <div className="love-sizes" role="group" aria-labelledby="love-size">
      {loveSizeNames.map(size => <button key={size} type="button" className="arc-icon" aria-pressed={save.size === size} onClick={() => play.choose({ size })}>
        <strong>{sizeLabels[size]}</strong>{loveSizes[size]} × {loveSizes[size]}
      </button>)}
    </div>
    <button type="button" className="arc-primary love-go" onClick={() => { play.open(); onPlay(); }}>
      {running ? `Weiter, noch ${couplesLeft(running)} Paare` : game ? `Runde ${game.round + 1}` : 'Los geht’s'} <ArrowForwardRounded aria-hidden="true" />
    </button>
    {running && <button type="button" className="arc-icon number-restart" onClick={() => { play.restart(); onPlay(); }}><RestartAltRounded /> Neu anfangen</button>}
  </div>;
}
