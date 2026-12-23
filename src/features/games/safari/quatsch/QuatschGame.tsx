import { useEffect, useRef, useState } from 'react';
import { ArrowBackRounded, CheckRounded, GroupRounded, PersonRounded, PlayArrowRounded, ReplayRounded, VolumeOffRounded, VolumeUpRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { ConfettiBurst } from '../../../../components/atoms/ConfettiBurst';
import { safariAssets, shuffled } from '../safariData';
import { useBalloonAudio } from '../balloons/useBalloonAudio';
import { Creature } from './Creature';
import { QuatschPlayground } from './QuatschPlayground';
import { partChoices, parts, slotLabels, slots, trials, turnLabel, type Part, type Players } from './parts';
import './quatsch.css';
import './creature.css';

type Screen = 'start' | 'workshop' | 'playground' | 'party';

function CreaturePreview({ chosen, hue, party }: { chosen: Part[]; hue: number; party?: boolean }) {
  return <div className="qa-preview" data-party={party}>
    <Creature face={chosen[0]} feet={chosen[1]} tail={chosen[2]} hue={hue} />
    <div className="qa-stickers" aria-label="Deine Tierteile">
      {slots.map((slot, index) => {
        const part = chosen[index];
        const label = slotLabels[slot].label;
        return <span key={slot} className="qa-sticker" data-found={!!part} title={part ? parts[part].name : label}
          aria-label={part ? parts[part].name : `Noch offen: ${label}`}>
          {part ? parts[part].hint : slotLabels[slot].icon}
        </span>;
      })}
    </div>
  </div>;
}

export function QuatschGame({ backTo, huntTo }: { backTo: string; huntTo: string }) {
  const [screen, setScreen] = useState<Screen>('start');
  const [players, setPlayers] = useState<Players>(1);
  const [round, setRound] = useState(0);
  const [hue, setHue] = useState(0);
  const [offers, setOffers] = useState<Part[][]>([]);
  const [chosen, setChosen] = useState<Part[]>([]);
  const [step, setStep] = useState(0);
  const [trial, setTrial] = useState(0);
  const audio = useBalloonAudio();
  const active = useRef<HTMLButtonElement>(null);
  const pick = chosen[step];
  const slot = slots[step];
  const allChosen = chosen.length === slots.length;
  const animalName = allChosen ? chosen.map(id => parts[id].word).join('-') : '';

  useEffect(() => {
    if (screen === 'workshop' || screen === 'party') active.current?.focus({ preventScroll: true });
  }, [screen, pick, step]);

  function start() {
    setRound(value => value + 1);
    setHue(value => (value + 1) % 3);
    setChosen([]);
    setOffers(slots.map(key => shuffled<Part>(partChoices[key])));
    setStep(0);
    setTrial(0);
    setScreen('workshop');
    audio.play('pop');
  }

  function choose(part: Part) {
    if (pick) return;
    setChosen(current => current.length === step ? [...current, part] : current);
    audio.play('reveal');
  }

  function advanceBuild() {
    if (allChosen) setScreen('playground');
    else setStep(value => value + 1);
  }

  function advanceTrial() {
    if (trial + 1 < trials.length) setTrial(value => value + 1);
    else {
      setScreen('party');
      audio.play('cheer');
    }
  }

  const scene = screen === 'party' ? 'finale' : screen === 'playground' ? trials[trial].scene : 'monkeys';
  return <div className="qa-world" data-screen={screen}>
    <div className="qa-backdrop" aria-hidden="true" style={{ backgroundImage: `url("${safariAssets}${scene}.webp")` }} />
    <header className="qa-header">
      {screen === 'start'
        ? <Link className="qa-control" to={backTo} aria-label="Zurück zu den Spielen"><ArrowBackRounded /></Link>
        : <button className="qa-control" type="button" onClick={() => setScreen('start')} aria-label="Zum Spielmenü"><ArrowBackRounded /></button>}
      <h1>Ballon-Bande</h1>
      <button className="qa-control" aria-label="Soundeffekte" aria-pressed={audio.enabled} type="button" onClick={audio.toggle}>
        {audio.enabled ? <VolumeUpRounded /> : <VolumeOffRounded />}
      </button>
    </header>

    {screen === 'start' && <section className="qa-panel qa-start" aria-labelledby="qa-start-title">
      <div className="qa-start-art" aria-hidden="true">
        <span className="qa-start-balloon" data-color="0">💧</span>
        <span className="qa-start-balloon" data-color="1">🛼</span>
        <span className="qa-start-balloon" data-color="2">💫</span>
        <img className="qa-kito" src={`${safariAssets}kito.png`} alt="" draggable={false} />
      </div>
      <h2 id="qa-start-title">Bau dir ein Quatschtier!</h2>
      <p>Lass drei Ballons platzen. Finde lustige Teile. Probier aus, was dein Tier kann!</p>
      <div className="qa-modes" role="group" aria-label="Mitspieler">
        <button className="qa-secondary" type="button" aria-pressed={players === 1} onClick={() => setPlayers(1)}><PersonRounded /> Allein</button>
        <button className="qa-secondary" type="button" aria-pressed={players === 2} onClick={() => setPlayers(2)}><GroupRounded /> Zu zweit</button>
      </div>
      <button className="qa-primary" type="button" onClick={start}><PlayArrowRounded /> Los geht’s!</button>
      <Link to={huntTo} className="qa-mode-link">🎈 Zur Ballonjagd</Link>
    </section>}

    {screen === 'workshop' && <section className="qa-panel qa-workshop" aria-labelledby="qa-build-title">
      <div className="qa-build-hud">
        <span>{turnLabel(players, step, round - 1)}</span>
        <span aria-label={`${chosen.length} von 3 Teilen gefunden`}>{slots.map((key, index) =>
          <i data-won={index < chosen.length} key={key}>{index < chosen.length ? <CheckRounded /> : slotLabels[key].icon}</i>)}</span>
      </div>
      <h2 id="qa-build-title">{pick ? parts[pick].name + '!' : slotLabels[slot].prompt}</h2>
      <div className="qa-build-row">
        <CreaturePreview key={chosen.length} chosen={chosen} hue={hue} />
        <div className="qa-build-controls">
          {!pick ? <>
            <p>Tipp auf einen Ballon.</p>
            <div className="qa-options" aria-label="Überraschungsballons">
              {offers[step].map((part, index) => <button ref={index === 0 ? active : undefined} className="qa-choice" data-color={index} key={part}
                type="button" onClick={() => choose(part)} aria-label={`Ballon ${index + 1} öffnen – Hinweis ${parts[part].hint}`}>
                <span aria-hidden="true">{parts[part].hint}</span>
              </button>)}
            </div>
          </> : <div className="qa-reveal" role="status">
            <span className="qa-reveal-badge" aria-hidden="true">{parts[pick].hint}</span>
            <ConfettiBurst />
            <button className="qa-primary" ref={active} type="button" onClick={advanceBuild}>
              <PlayArrowRounded /> {allChosen ? 'Ab auf den Spielplatz!' : 'Nächster Ballon'}
            </button>
          </div>}
        </div>
      </div>
    </section>}

    {screen === 'playground' && <QuatschPlayground key={trial} chosen={chosen} hue={hue} step={trial} players={players}
      starter={round - 1} play={audio.play} onNext={advanceTrial} />}

    {screen === 'party' && <section className="qa-panel qa-party" aria-labelledby="qa-party-title">
      <ConfettiBurst variant="rain" />
      <div className="qa-party-bananas" aria-label="Drei Bananen gesammelt">🍌 🍌 🍌</div>
      <h2 id="qa-party-title">{animalName}!</h2>
      <CreaturePreview chosen={chosen} hue={hue} party />
      <p>Das ist {players === 2 ? 'euer' : 'dein'} Quatschtier. Party geschafft!</p>
      <div className="qa-play-actions">
        <button className="qa-secondary" type="button" onClick={() => { setTrial(0); setScreen('playground'); }}><ReplayRounded /> Kräfte testen</button>
        <button className="qa-primary" ref={active} type="button" onClick={start}><PlayArrowRounded /> Neues Tier</button>
      </div>
    </section>}
  </div>;
}
