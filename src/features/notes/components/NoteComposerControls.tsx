import { CheckRounded } from '@mui/icons-material';
import { Box, Button, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { noteColors, noteIcons, noteKindLabels } from '../constants/noteOptions';
import { notePaper } from '../utils/notePresentation';

export type NoteVisibility = 'always' | 'tomorrow' | 'sunday' | 'date';

export function NoteKindPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Box>
      <Typography className="fh-note-section-label">Art</Typography>
      <ToggleButtonGroup exclusive value={value} onChange={(_, next) => next && onChange(next)} className="fh-note-kind-grid" aria-label="Art" role="radiogroup">
        {noteIcons.map(icon => (
          <ToggleButton key={icon} value={icon} aria-label={noteKindLabels[icon]}>
            <span>{icon}</span>
            <small>{noteKindLabels[icon]}</small>
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}

export function NoteColorPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Box>
      <Typography className="fh-note-section-label">Farbe · {notePaper(value).label}</Typography>
      <Stack direction="row" gap={1} className="fh-note-color-row" role="radiogroup" aria-label="Farbe">
        {noteColors.map(color => (
          <Button
            key={color}
            type="button"
            className={`fh-note-color ${value === color ? 'is-selected' : ''}`}
            aria-label={`Farbe ${notePaper(color).label}`}
            aria-pressed={value === color}
            onClick={() => onChange(color)}
            style={{ background: notePaper(color).background, color: notePaper(color).accent }}
          >
            {value === color && <CheckRounded fontSize="small" />}
          </Button>
        ))}
      </Stack>
    </Box>
  );
}

interface VisibilityPickerProps {
  value: NoteVisibility;
  expiresOn: string | null;
  onChange: (value: string) => void;
  onDateChange: (value: string | null) => void;
}

export function VisibilityPicker({ value, expiresOn, onChange, onDateChange }: VisibilityPickerProps) {
  const dateLabel = expiresOn
    ? new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }).format(new Date(`${expiresOn}T12:00:00`))
    : 'Datum …';
  return (
    <Box>
      <Typography className="fh-note-section-label">Sichtbar bis</Typography>
      <ToggleButtonGroup exclusive value={value} onChange={(_, next) => next && onChange(next)} className="fh-note-visibility" aria-label="Sichtbarkeit">
        <ToggleButton value="always">Immer</ToggleButton>
        <ToggleButton value="tomorrow">Morgen</ToggleButton>
        <ToggleButton value="sunday">Sonntag</ToggleButton>
        <ToggleButton value="date">{dateLabel}</ToggleButton>
      </ToggleButtonGroup>
      {value === 'date' && (
        <TextField
          type="date"
          label="Datum"
          value={expiresOn ?? ''}
          onChange={event => onDateChange(event.target.value || null)}
          InputLabelProps={{ shrink: true }}
          inputProps={{ min: new Date().toISOString().slice(0, 10) }}
        />
      )}
    </Box>
  );
}
