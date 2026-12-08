import { CollectionsRounded, ImageRounded, MovieRounded } from '@mui/icons-material';
import { Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';

export type MemoryMediaFilter = 'ALL' | 'IMAGE' | 'VIDEO';

interface MemoryMediaFiltersProps {
  value: MemoryMediaFilter;
  counts: { all: number; images: number; videos: number };
  onChange: (value: MemoryMediaFilter) => void;
}

export function MemoryMediaFilters({ value, counts, onChange }: MemoryMediaFiltersProps) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between" gap={1.5}>
      <Typography variant="h6" component="h2">Galerie</Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={value}
        aria-label="Galerie filtern"
        onChange={(_, next: MemoryMediaFilter | null) => { if (next) onChange(next); }}
      >
        <ToggleButton value="ALL" aria-label={`Alle Medien, ${counts.all}`}><CollectionsRounded fontSize="small" sx={{ mr: 0.75 }} />Alle ({counts.all})</ToggleButton>
        <ToggleButton value="IMAGE" aria-label={`Fotos, ${counts.images}`}><ImageRounded fontSize="small" sx={{ mr: 0.75 }} />Fotos ({counts.images})</ToggleButton>
        <ToggleButton value="VIDEO" aria-label={`Videos, ${counts.videos}`}><MovieRounded fontSize="small" sx={{ mr: 0.75 }} />Videos ({counts.videos})</ToggleButton>
      </ToggleButtonGroup>
    </Stack>
  );
}
