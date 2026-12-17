import { CheckRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAppearance } from '../../../app/providers/AppearanceProvider';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { themePresets } from '../../../theme';
import type { AdminField } from '../types/field';
import { AdminPanel, PanelPart } from './AdminPanel';

const designs = [
  { value: 'atelier', name: 'Atelier', note: 'Papier, Glas und Handschrift', radius: 14 },
  { value: 'current', name: 'Klassisch', note: 'Schlicht und vertraut', radius: 5 },
] as const;

/** Kleine Seite in den Farben des Designs. */
function DesignPicture({ preset, radius }: { preset: (typeof designs)[number]['value']; radius: number }) {
  const { background, action, accent } = themePresets[preset].schemes.light;
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" strokeLinecap="round">
      <rect width="320" height="180" fill={background.canvas} />
      <rect x="14" y="14" width="62" height="152" rx={radius} fill={background.surface} />
      <path d="M26 34h30M26 52h38M26 70h26M26 88h34" stroke={action.primary} strokeWidth="5" opacity=".55" />
      <rect x="90" y="46" width="128" height="120" rx={radius} fill={background.surface} />
      <rect x="230" y="46" width="76" height="56" rx={radius} fill={action.primary} />
      <rect x="230" y="110" width="76" height="56" rx={radius} fill={background.surface} />
      <path d="M92 28h86" stroke={action.primary} strokeWidth="9" />
      <path d="M106 70h60M106 92h92M106 114h78" stroke={accent.clay} strokeWidth="6" />
    </svg>
  );
}

export function DesignPanel({ field }: { field: AdminField }) {
  const { presetId, setPresetId } = useAppearance();
  const value = presetId === 'atelier' ? 'atelier' : 'current';
  return (
    <AdminPanel
      field={field}
      sentence="Gilt nur für dieses Gerät und sofort."
      side={<>
        <PanelPart title="Hell oder dunkel?" text="Das stellt jede Person selbst ein." />
        <Button fullWidth variant="outlined" component={Link} to="/settings">Meine Einstellungen</Button>
      </>}
    >
      <ChoiceChips
        className="fh-design-choice"
        label="Design"
        variant="tile"
        value={value}
        onChange={setPresetId}
        options={designs.map(design => ({
          value: design.value,
          icon: <DesignPicture preset={design.value} radius={design.radius} />,
          label: <><b>{design.value === value && <CheckRounded />}{design.name}</b><small>{design.note}</small></>,
        }))}
      />
    </AdminPanel>
  );
}
