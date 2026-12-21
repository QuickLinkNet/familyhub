import { useEffect, useState } from 'react';
import { ArrowBackRounded, EmojiEventsRounded, LockRounded, ReplayRounded } from '@mui/icons-material';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SafariFrame } from './SafariFrame';
import { calculateProgress, shuffled, spriteNames, spriteUrl, type FunGame, type Sprite } from './safariData';
import { speakSafari, stopSafariVoice } from './safariVoice';
import { useSafariProgress } from './useSafariProgress';

const memorySprites: Sprite[] = ['banana', 'stone', 'red', 'leaf', 'drop', 'crystal'];

function MemoryGame({ onFinish }: { onFinish: () => void }) {
  const [cards] = useState(() => shuffled([...memorySprites, ...memorySprites]));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const finished = matched.length === cards.length;
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    const same = cards[a] === cards[b];
    const timer = window.setTimeout(() => {
      if (same) { setMatched(previous => [...previous, a, b]); speakSafari('correct'); }
      setOpen([]);
    }, same ? 450 : 1000);
    return () => window.clearTimeout(timer);
  }, [open, cards]);
  useEffect(() => { if (finished) onFinish(); }, [finished, onFinish]);
  return <div className="safari-memory-grid" aria-label="Tier-Memory">
    {cards.map((sprite, index) => {
      const visible = open.includes(index) || matched.includes(index);
      return <button key={index} type="button" className={`safari-memory-card${visible ? ' is-open' : ''}${matched.includes(index) ? ' is-matched' : ''}`}
        aria-label={visible ? spriteNames[sprite] : `Karte ${index + 1} umdrehen`} disabled={open.length === 2 || visible} onClick={() => setOpen(previous => [...previous, index])}>
        {visible ? <img src={spriteUrl(sprite)} alt="" /> : <span aria-hidden="true">★</span>}
      </button>;
    })}
  </div>;
}

const balloonPositions = [
  [24, 34], [46, 26], [72, 32], [35, 54], [60, 53], [84, 55],
  [18, 68], [43, 74], [68, 75], [88, 27], [28, 19], [54, 18],
  [76, 64], [48, 47], [90, 75]
] as const;

function BalloonGame({ onFinish }: { onFinish: () => void }) {
  const [popped, setPopped] = useState<number[]>([]);
  const finished = popped.length === balloonPositions.length;
  useEffect(() => { if (finished) onFinish(); }, [finished, onFinish]);
  return <div className="safari-balloons" aria-label="Ballon-Spaß">
    {balloonPositions.map(([x, y], i) => <button key={i} type="button" disabled={popped.includes(i)} aria-label={`Ballon ${i + 1}`}
      className={`safari-balloon balloon-${i % 5}${popped.includes(i) ? ' is-popped' : ''}`}
      style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * -.22}s` }}
      onClick={() => { setPopped(previous => previous.includes(i) ? previous : [...previous, i]); }} />)}
    <span className="safari-balloon-score" aria-live="polite">{popped.length}/{balloonPositions.length}</span>
  </div>;
}

export function FunGamePage({ demo = false }: { demo?: boolean }) {
  const { game } = useParams<{ game: string }>();
  const live = useSafariProgress(!demo);
  const { loading, error, retry } = live;
  const progress = demo ? calculateProgress([1, 2, 3, 4, 5, 6]) : live.progress;
  const navigate = useNavigate();
  const [round, setRound] = useState(0);
  const [finished, setFinished] = useState(false);
  const valid = game === 'memory' || game === 'balloons';
  const available = valid && progress.unlockedGames.includes(game as FunGame);
  const voice = game === 'memory' ? 'memory' : 'balloons';
  useEffect(() => { if (available) speakSafari(voice); return () => stopSafariVoice(); }, [available, voice, round]);
  if (!valid) return <Link to="/games">Zurück zu den Spielen</Link>;
  return <SafariFrame scene={game === 'memory' ? 'meadow' : 'zebra'} stars={progress.stars} onBack={() => navigate(demo ? '/games/safari-demo' : '/games')} onSpeak={() => speakSafari(finished ? 'funDone' : voice)}>
    {loading || error || !available ? <div className="safari-overlay"><div className="safari-dialog">
      {loading ? <p>Spielstand wird geladen …</p> : error ? <><p>Spielstand konnte nicht geladen werden.</p><button className="safari-round" onClick={() => void retry()} aria-label="Spielstand erneut laden"><ReplayRounded /></button></> : <><LockRounded /><p>Erst {game === 'memory' ? 3 : 6} Safari-Sterne sammeln.</p><Link className="safari-round" to="/games/safari" aria-label="Zur Zahlen-Safari"><ArrowBackRounded /></Link></>}
    </div></div> : game === 'memory'
      ? <MemoryGame key={round} onFinish={() => { if (!finished) { setFinished(true); speakSafari('funDone'); } }} />
      : <BalloonGame key={round} onFinish={() => { if (!finished) { setFinished(true); speakSafari('funDone'); } }} />}
    {finished && <div className="safari-overlay"><div className="safari-dialog"><EmojiEventsRounded className="safari-fun-trophy" /><h2>Geschafft!</h2><button className="safari-round safari-big" aria-label="Noch einmal spielen" onClick={() => { setFinished(false); setRound(previous => previous + 1); }}><ReplayRounded /></button></div></div>}
  </SafariFrame>;
}
