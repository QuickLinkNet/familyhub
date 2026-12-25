import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { ArrowBackRounded, CheckRounded, EmojiEventsRounded, GroupRounded, PauseRounded, PersonRounded, PlayArrowRounded, ReplayRounded, VolumeOffRounded, VolumeUpRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { ConfettiBurst } from '../../../../components/atoms/ConfettiBurst';
import { safariAssets } from '../safariData';
import {
  balloonHit, balloonMissions, balloonSymbols, balloonWaveComplete, makeBalloonWave, replaceBalloon,
  type BalloonFlight, type BalloonPace, type BalloonPlayers, type BalloonWave
} from './balloonWave';
import { useBalloonAudio } from './useBalloonAudio';
import './balloons.css';

type Pop = { id: number; left: number; top: number; symbol: BalloonFlight['symbol']; hit: boolean };

function BalloonSetup({ players, pace, onPlayers, onPace, onStart }: {
  players: BalloonPlayers; pace: BalloonPace;
  onPlayers: (value: BalloonPlayers) => void; onPace: (value: BalloonPace) => void; onStart: () => void;
}) {
  return <section className="fh-balloon-panel fh-balloon-setup" aria-labelledby="fh-balloon-setup-title">
    <img className="fh-balloon-mascot" src={`${safariAssets}kito.png`} alt="" draggable={false} />
    <div className="fh-balloon-setup-copy">
      <h2 id="fh-balloon-setup-title">Auf zur Ballonjagd!</h2>
      <p>Schau auf dein Zeichen. Tipp auf die passenden Ballons, bevor sie davonfliegen!</p>
    </div>
    <div className="fh-balloon-options" role="group" aria-label="Wer spielt mit?">
      <button type="button" aria-pressed={players === 1} onClick={() => onPlayers(1)}><PersonRounded /> Allein</button>
      <button type="button" aria-pressed={players === 2} onClick={() => onPlayers(2)}><GroupRounded /> Zu zweit</button>
    </div>
    <div className="fh-balloon-options" role="group" aria-label="Tempo">
      <button type="button" aria-pressed={pace === 'calm'} onClick={() => onPace('calm')}><span aria-hidden="true">🐢</span> Gemütlich</button>
      <button type="button" aria-pressed={pace === 'quick'} onClick={() => onPace('quick')}><span aria-hidden="true">⚡</span> Flink</button>
    </div>
    <button className="fh-balloon-action" type="button" onClick={onStart}><PlayArrowRounded /> Los geht’s!</button>
  </section>;
}

function BalloonTargets({ wave, players }: { wave: BalloonWave; players: BalloonPlayers }) {
  return <div className="fh-balloon-targets" aria-label="Was fangt ihr?">
    {wave.goals.map(({ symbol, count, need }, index) => {
      const { icon, label, plural } = balloonSymbols[symbol];
      return <div className="fh-balloon-target" data-symbol={symbol} data-done={count === need} key={symbol}>
        <span className="fh-balloon-target-icon" aria-hidden="true">{icon}</span>
        <div>
          <strong>{players === 2 ? `Kind ${index + 1} · ${label}` : `Fang ${plural}!`}</strong>
          <div className="fh-balloon-pips" aria-hidden="true">
            {Array.from({ length: need }, (_, dot) => <span key={dot} data-filled={dot < count}>{dot < count ? <CheckRounded /> : icon}</span>)}
          </div>
        </div>
        <span className="fh-balloon-goal-count">{count}/{need}</span>
      </div>;
    })}
  </div>;
}

export function BalloonGame({ backTo }: { backTo: string }) {
  const [players, setPlayers] = useState<BalloonPlayers>(1);
  const [pace, setPace] = useState<BalloonPace>('calm');
  const [round, setRound] = useState(0);
  const [waveNumber, setWaveNumber] = useState(0);
  const [wave, setWave] = useState<BalloonWave | null>(null);
  const [previousGold, setPreviousGold] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pop, setPop] = useState<Pop | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const board = useRef<HTMLDivElement>(null);
  const panelAction = useRef<HTMLButtonElement>(null);
  const audio = useBalloonAudio();
  const mission = balloonMissions[round];
  const complete = wave !== null && balloonWaveComplete(wave);
  const finalWave = complete && round === balloonMissions.length - 1;
  const playing = !!wave && !complete && !paused;

  useEffect(() => {
    if (paused || complete) panelAction.current?.focus({ preventScroll: true });
  }, [paused, complete]);

  useEffect(() => {
    if (!playing) return;
    const hide = () => { if (document.hidden) setPaused(true); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setPaused(true); };
    document.addEventListener('visibilitychange', hide);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      document.removeEventListener('keydown', escape);
    };
  }, [playing]);

  function startWave(index: number) {
    setRound(index);
    setWaveNumber(current => current + 1);
    const next = makeBalloonWave(index, players, Math.random());
    setWave(next);
    setPaused(false);
    setPop(null);
    setAnnouncement(`Runde ${index + 1}. ${next.goals.map(goal => `${goal.need} × ${balloonSymbols[goal.symbol].label}`).join(' und ')} fangen.`);
    audio.play('pop');
    requestAnimationFrame(() => board.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true }));
  }

  function restart() {
    setPreviousGold(0);
    startWave(0);
  }

  function nextWave() {
    setPreviousGold(current => current + (wave?.gold ?? 0));
    startWave(round + 1);
  }

  function flyAway(lane: number, id: number) {
    if (!playing) return;
    const random = Math.random();
    setWave(current => current && replaceBalloon(current, lane, id, false, random));
  }

  function tapBalloon(event: MouseEvent<HTMLButtonElement>, flight: BalloonFlight, lane: number) {
    if (!playing || !wave || !board.current || wave.flights[lane].id !== flight.id) return;
    const type = balloonHit(wave, flight.symbol);
    const bounds = board.current.getBoundingClientRect();
    const button = event.currentTarget.getBoundingClientRect();
    setPop({ id: flight.id, symbol: flight.symbol, hit: type !== 'try-again',
      left: button.left + button.width / 2 - bounds.left, top: button.top + button.height / 2 - bounds.top });
    if (type === 'try-again') {
      setAnnouncement('Schau auf dein Zeichen!');
      return;
    }

    const random = Math.random();
    const result = replaceBalloon(wave, lane, flight.id, true, random);
    const waveWon = balloonWaveComplete(result);
    audio.play(waveWon ? 'cheer' : type === 'gold' ? 'gold' : 'pop');
    setAnnouncement(waveWon ? `Runde ${round + 1} geschafft!` : type === 'gold'
      ? 'Goldballon gefangen!'
      : result.goals.map(goal => `${goal.count} von ${goal.need} × ${balloonSymbols[goal.symbol].label}`).join(', '));
    setWave(current => current && replaceBalloon(current, lane, flight.id, true, random));
  }

  const totalTargets = balloonMissions.reduce((sum, entry) => sum + (players === 1 ? entry.solo : entry.team * 2), 0);
  const gold = previousGold + (wave?.gold ?? 0);
  return <div className="fh-balloon-world">
    <div className="fh-balloon-scene" style={{ backgroundImage: `url("${safariAssets}${mission.scene}.webp")` }} aria-hidden="true" />
    <header className="fh-balloon-header">
      <Link className="fh-balloon-control" to={backTo} aria-label="Zurück"><ArrowBackRounded /></Link>
      <h1>Ballon-Spaß</h1>
      <div className="fh-balloon-controls">
        {playing && <button className="fh-balloon-control" type="button" aria-label="Pause" onClick={() => setPaused(true)}><PauseRounded /></button>}
        <button className="fh-balloon-control" type="button" aria-label="Soundeffekte" aria-pressed={audio.enabled} onClick={audio.toggle}>
          {audio.enabled ? <VolumeUpRounded /> : <VolumeOffRounded />}
        </button>
      </div>
    </header>

    {wave && <div className="fh-balloon-hud">
      <div className="fh-balloon-wave-label">
        <span aria-label={`Runde ${round + 1} von ${balloonMissions.length}`}>
          {balloonMissions.map((entry, index) => <i key={entry.title} data-state={index === round ? 'now' : index < round ? 'done' : 'next'} aria-hidden="true" />)}
        </span>
        <strong>{mission.title}</strong>
        {gold > 0 && <span className="fh-balloon-gold" aria-label={`${gold} Goldballon${gold === 1 ? '' : 's'}`}>✦ {gold}</span>}
      </div>
      <BalloonTargets wave={wave} players={players} />
    </div>}

    <div className="fh-balloon-arena">
      <div className="fh-balloon-board" ref={board} inert={!playing} data-paused={!playing} aria-label="Ballon-Spielfeld">
        {wave?.flights.map((flight, lane) => <div key={`${waveNumber}-${lane}`} className="fh-balloon-flight" data-lane={lane} data-cycle={flight.cycle}
          style={{ '--flight-time': `${mission[pace]}s`, '--flight-offset': `${-mission[pace] * flight.phase}s` } as CSSProperties}
          onAnimationEnd={event => { if (event.target === event.currentTarget) flyAway(lane, flight.id); }}>
          <button className="fh-balloon-orb" type="button" data-symbol={flight.symbol} aria-label={balloonSymbols[flight.symbol].balloon}
            onClick={event => tapBalloon(event, flight, lane)}><span aria-hidden="true">{balloonSymbols[flight.symbol].icon}</span></button>
        </div>)}
        {pop && <span key={pop.id} className="fh-balloon-pop" data-symbol={pop.symbol} data-hit={pop.hit}
          style={{ left: pop.left, top: pop.top }} aria-hidden="true" onAnimationEnd={() => setPop(current => current === pop ? null : current)}>
          {pop.hit ? balloonSymbols[pop.symbol].icon : wave?.goals.filter(goal => goal.count < goal.need).map(goal => balloonSymbols[goal.symbol].icon).join(' ')}
        </span>}
      </div>
      {!wave && <BalloonSetup players={players} pace={pace} onPlayers={setPlayers} onPace={setPace} onStart={restart} />}
      {paused && !complete && <section className="fh-balloon-panel" aria-label="Spiel pausiert">
        <h2>Kurze Pause</h2>
        <button ref={panelAction} className="fh-balloon-action" type="button" onClick={() => {
          setPaused(false);
          requestAnimationFrame(() => board.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true }));
        }}><PlayArrowRounded /> Weiterjagen</button>
      </section>}
      {complete && <section className="fh-balloon-panel fh-balloon-win" aria-live="polite">
        <ConfettiBurst variant="rain" />
        <div className="fh-balloon-medal" aria-hidden="true">{finalWave ? <EmojiEventsRounded /> : <CheckRounded />}</div>
        <h2>{finalWave ? (players === 2 ? 'Superteam!' : 'Ballon-Champion!') : 'Runde geschafft!'}</h2>
        <p>{finalWave ? `${totalTargets} passende Ballons gefangen${gold ? ` und ${gold} Goldballon${gold === 1 ? '' : 's'} entdeckt` : ''}!` : 'Die nächsten Ballons warten schon.'}</p>
        <button ref={panelAction} className="fh-balloon-action" type="button" onClick={finalWave ? restart : nextWave}>
          {finalWave ? <ReplayRounded /> : <PlayArrowRounded />}{finalWave ? 'Noch mal!' : 'Nächste Runde'}
        </button>
        {finalWave && <button className="fh-balloon-secondary" type="button" onClick={() => {
          setWave(null); setRound(0); setPreviousGold(0); setAnnouncement('');
        }}>Spiel ändern</button>}
      </section>}
    </div>
    <span className="fh-balloon-sr" role="status">{announcement}</span>
  </div>;
}
