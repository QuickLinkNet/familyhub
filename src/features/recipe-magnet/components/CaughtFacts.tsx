import { CheckRounded } from '@mui/icons-material';

interface CaughtFactsProps { hasPhoto: boolean; ingredients: number; steps: number; servings: number }

/** Am Handy auf einen Blick: Das alles hing am Magneten. */
export function CaughtFacts({ hasPhoto, ingredients, steps, servings }: CaughtFactsProps) {
  const counts = [
    { label: ingredients === 1 ? 'Zutat' : 'Zutaten', value: ingredients },
    { label: steps === 1 ? 'Schritt' : 'Schritte', value: steps },
    { label: servings === 1 ? 'Portion' : 'Portionen', value: servings },
  ].filter(fact => fact.value > 0);
  return (
    <ul className="fh-catch-facts">
      {hasPhoto && <li><CheckRounded />Foto</li>}
      {counts.map(fact => <li key={fact.label}><b>{fact.value}</b>{fact.label}</li>)}
    </ul>
  );
}
