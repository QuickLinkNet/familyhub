import { RestaurantRounded } from '@mui/icons-material';
import { Card, CardContent, Stack, Typography } from '@mui/material';
import type { MealPlanEntry } from '../../meals/types/meal';

const mealLabels = { BREAKFAST: 'Frühstück', LUNCH: 'Mittag', DINNER: 'Abendessen' } as const;

export function AtelierWallMeals({ entries }: { entries: MealPlanEntry[] }) {
  return <Card className="fh-atelier-wall-card fh-atelier-wall-meals"><CardContent>
    <Stack direction="row" alignItems="center" gap={1} mb={1.5}><span className="fh-atelier-card-icon"><RestaurantRounded /></span><Typography variant="h6">Heute essen wir</Typography></Stack>
    {entries.length === 0
      ? <Typography className="fh-atelier-wall-empty">Noch kein Essen geplant.</Typography>
      : <Stack gap={1}>{entries.slice(0, 3).map(entry => <Stack key={entry.id} direction="row" justifyContent="space-between" gap={1}><Typography fontWeight={800}>{entry.title}</Typography><Typography color="text.secondary" variant="body2">{mealLabels[entry.mealType]}</Typography></Stack>)}</Stack>}
  </CardContent></Card>;
}
