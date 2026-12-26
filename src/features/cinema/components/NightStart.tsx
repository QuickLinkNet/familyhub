import { LiveTvRounded, MovieOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { NightFilter, TitleKind } from '../types/cinema';

const lengths: Record<TitleKind, { value: string; label: string }[]> = {
  movie: [{ value: '0', label: 'Egal' }, { value: '100', label: 'bis 1 Std. 40' }, { value: '120', label: 'bis 2 Std.' }, { value: '150', label: 'bis 2 Std. 30' }],
  series: [{ value: '0', label: 'Egal' }, { value: '30', label: 'bis 30 Min.' }, { value: '60', label: 'bis 1 Std.' }],
};

/** Vor dem Wischen: Worauf habt ihr heute Lust? */
export function NightStart({ pending, error, onStart }: { pending: boolean; error: string | null; onStart: (filter: NightFilter) => void }) {
  const { partner } = useCinemaRoom();
  const [kind, setKind] = useState<TitleKind>('movie');
  const [minutes, setMinutes] = useState('0');
  const [subscriptionOnly, setSubscriptionOnly] = useState(false);
  return (
    <div className="fh-night-start">
      <h2>Kinoabend</h2>
      <p className="fh-stage-note">{partner ? 'Ihr wischt beide auf dem eigenen Gerät. Sagt ihr beide Ja, geht der Vorhang auf.' : 'Wisch dich durch deine Liste. Beim ersten Ja geht der Vorhang auf.'}</p>
      <div className="fh-night-form">
        <ChoiceChips label="Film oder Serie" value={kind} onChange={next => { setKind(next); setMinutes('0'); }} options={[{ value: 'movie', label: 'Film', icon: <MovieOutlined /> }, { value: 'series', label: 'Neue Serie', icon: <LiveTvRounded /> }]} />
        <ChoiceChips label="Wie lang höchstens?" value={minutes} onChange={setMinutes} options={lengths[kind]} />
        <SwitchRow title="Nur ohne Aufpreis" note="In euren Abos oder kostenlos" checked={subscriptionOnly} onChange={setSubscriptionOnly} />
      </div>
      {error && <p className="fh-stage-error" role="alert">{error}</p>}
      <Button className="is-light" disabled={pending} onClick={() => onStart({ kind, maxMinutes: Number(minutes) || null, subscriptionOnly })}>Los geht’s</Button>
    </div>
  );
}
