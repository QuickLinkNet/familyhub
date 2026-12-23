import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PlayArrowRounded, ReplayRounded } from '@mui/icons-material';
import { safariAssets } from '../safariData';
import { Creature } from './Creature';
import { parts, trials, turnLabel, type Part, type Players, type Power } from './parts';
import type { useBalloonAudio } from '../balloons/useBalloonAudio';

type Sound = Parameters<ReturnType<typeof useBalloonAudio>['play']>[0];

const effects: Record<Power, { particles: string[]; success: string; sound: Sound }> = {
  water: { particles: ['💦', '💧', '💦'], success: 'Das Zebra ist pitschnass!', sound: 'splash' },
  wind: { particles: ['🍃', '💨', '🍂'], success: 'Jetzt hat das Zebra eine Blätterfrisur!', sound: 'breeze' },
  bubble: { particles: ['🫧', '◯', '🫧'], success: 'Das Zebra hat einen Blasenbart!', sound: 'bubbles' },
  hop: { particles: ['💧', '✨', '🐾'], success: 'Mit einem Riesensatz rüber!', sound: 'boing' },
  roll: { particles: ['💦', '💨', '✨'], success: 'Durch die Pfütze geflitzt!', sound: 'wheels' },
  bounce: { particles: ['💦', '💫', '✨'], success: 'Boing! Du bist drüben!', sound: 'boing' },
  spin: { particles: ['🍌', '✨', '🍌'], success: 'Bananenregen von oben!', sound: 'whirr' },
  drum: { particles: ['🎵', '🍌', '🎶'], success: 'Die ganze Safari tanzt!', sound: 'drums' },
  zoom: { particles: ['🔥', '🍌', '💫'], success: 'Raketenstart mitten in die Bananenparty!', sound: 'whirr' }
};
const partyBananas = [0, 1, 2];

function Zebra({ power }: { power?: Power }) {
  const reaction = power === 'water' ? '💦' : power === 'wind' ? '🍃' : power === 'bubble' ? '🫧' : '';
  return <div className="qa-prop qa-zebra" data-reacted={!!reaction} aria-hidden="true">
    <span className="qa-prop-main">🦓</span>
    {reaction && <span className="qa-zebra-hat">{reaction}</span>}
  </div>;
}

export function QuatschPlayground({ chosen, hue, step, players, starter, play, onNext }: {
  chosen: Part[]; hue: number; step: number; players: Players; starter: number;
  play: (sound: Sound) => void; onNext: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const action = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const bananas = useRef<HTMLDivElement>(null);
  const trial = trials[step];
  const part = parts[chosen[step]];
  const effect = effects[part.effect];
  const motion = playing || played ? part.effect : undefined;
  const party = step === trials.length - 1;
  const collecting = party && played && picked.length < partyBananas.length;
  const finished = played && !collecting;

  useEffect(() => { action.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setPlaying(false);
      setPlayed(true);
    }, 1120);
    return () => window.clearTimeout(timer);
  }, [playing]);
  useEffect(() => {
    if (playing) return;
    if (collecting) bananas.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus({ preventScroll: true });
    else if (finished) next.current?.focus({ preventScroll: true });
  }, [collecting, finished, picked.length, playing]);

  function perform() {
    if (playing) return;
    setAttempt(value => value + 1);
    setPlaying(true);
    play(effect.sound);
  }

  function collectBanana(id: number) {
    if (!collecting || picked.includes(id)) return;
    setPicked(previous => previous.includes(id) ? previous : [...previous, id]);
    play(picked.length + 1 === partyBananas.length ? 'cheer' : 'gold');
  }

  return <section className="qa-panel qa-playground" aria-labelledby="qa-trial">
    <div className="qa-game-progress">
      <span>{turnLabel(players, 3 + step, starter)}</span>
      <span aria-label={`${step + Number(finished)} von 3 Stationen geschafft`}>
        {trials.map((entry, index) => <i key={entry.title} data-won={index < step || (index === step && finished)}>🍌</i>)}
      </span>
    </div>
    <h2 id="qa-trial">{trial.title}</h2>
    <div className="qa-play-scene" data-step={step} data-done={played && !playing}
      style={{ backgroundImage: `url("${safariAssets}${trial.scene}.webp")` }}>
      <div className="qa-imp" key={attempt}>
        <Creature face={chosen[0]} feet={chosen[1]} tail={chosen[2]} hue={hue} power={motion} />
      </div>
      {step === 0 && <Zebra power={played ? motion : undefined} />}
      {step === 1 && <div className="qa-prop qa-puddle" aria-hidden="true"><span>💧</span></div>}
      {party && !collecting && <div className="qa-prop qa-bananas" data-reacted={played} aria-hidden="true"><span>🍌</span><span>🎊</span></div>}
      {playing && <div className="qa-action-sparks" data-power={part.effect} aria-hidden="true" key={`sparks-${attempt}`}>
        {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ '--spark': i } as CSSProperties}>
          {effect.particles[i % effect.particles.length]}
        </span>)}
      </div>}
      {collecting && <div className="qa-banana-picks" aria-label="Bananen einsammeln" ref={bananas}>
        {partyBananas.map((id) => {
          const caught = picked.includes(id);
          return <button className="qa-banana-pick" key={id} type="button" data-index={id} disabled={caught}
            aria-label={`Banane ${id + 1} einsammeln`} onClick={() => collectBanana(id)}>
            <span aria-hidden="true">{caught ? '✨' : '🍌'}</span>
          </button>;
        })}
      </div>}
    </div>
    <p className="qa-trial-feedback" role="status">{collecting
      ? `Schnapp dir die Bananen! ${picked.length}/3`
      : played ? effect.success : trial.prompt}</p>
    {!collecting && <div className="qa-play-actions">
      <button ref={action} type="button" className={played ? 'qa-secondary' : 'qa-primary'} aria-disabled={playing} onClick={perform}>
        {played ? <ReplayRounded /> : <span aria-hidden="true">{part.hint}</span>}{played ? 'Nochmal' : part.verb}
      </button>
      {finished && <button className="qa-primary" ref={next} type="button" onClick={onNext}><PlayArrowRounded /> {trial.next}</button>}
    </div>}
  </section>;
}
