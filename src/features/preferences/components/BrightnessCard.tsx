import { CheckRounded, LightModeOutlined } from '@mui/icons-material';
import { useId } from 'react';
import { useAppearance, type AppearancePreference } from '../../../app/providers/AppearanceProvider';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { ThisDeviceNote } from './ThisDeviceNote';

const choices: Array<{ value: AppearancePreference; label: string }> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Hell' },
  { value: 'dark', label: 'Dunkel' },
  { value: 'night', label: 'Nacht' },
];

function Scene({ tone, clip }: { tone: string; clip?: string }) {
  return (
    <g className={`fh-look-scene is-${tone}`} clipPath={clip}>
      <rect className="fh-look-scene-sky" width="120" height="76" />
      <circle className="fh-look-scene-sun" cx="92" cy="20" r="9" />
      <path className="fh-look-scene-far" d="M0 50Q30 30 62 42T120 34V76H0z" />
      <path className="fh-look-scene-near" d="M0 62Q40 48 78 56T120 52V76H0z" />
      <path className="fh-look-scene-wall" d="M34 44h20v16H34z" />
      <path className="fh-look-scene-roof" d="M30 45L44 34l14 11z" />
      <path className="fh-look-scene-door" d="M41 51h6v9h-6z" />
    </g>
  );
}

function Picture({ look }: { look: AppearancePreference }) {
  const half = useId().replace(/:/g, '');
  return (
    <svg className="fh-look-scene-picture" viewBox="0 0 120 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {look === 'system' ? <>
        <defs><clipPath id={half}><path d="M0 0h74L46 76H0z" /></clipPath></defs>
        <Scene tone="dark" />
        <Scene tone="light" clip={`url(#${half})`} />
      </> : <Scene tone={look} />}
    </svg>
  );
}

/** Helligkeit als Bilder. Gilt wie bisher nur auf diesem Gerät. */
export function BrightnessCard() {
  const { preference, setPreference } = useAppearance();
  return (
    <PanelCard title="Aussehen" icon={<LightModeOutlined />} action={<ThisDeviceNote />}>
      <ChoiceChips
        className="fh-brightness"
        label="Aussehen"
        variant="tile"
        value={preference}
        onChange={setPreference}
        options={choices.map(({ value, label }) => ({ value, icon: <Picture look={value} />, label: <>{value === preference && <CheckRounded />}{label}</> }))}
      />
    </PanelCard>
  );
}
