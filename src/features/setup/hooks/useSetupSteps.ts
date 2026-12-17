import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface StepState {
  run: string;
  step: number;
}

/**
 * Schritt der Einrichtung im Browserverlauf, damit „Zurück“ einen Schritt zurückführt.
 * Nach dem Neuladen gilt ein alter Verlauf nicht mehr: Die Eingaben sind dann ja weg.
 */
export function useSetupSteps() {
  const navigate = useNavigate();
  const saved = useLocation().state as StepState | null;
  const [run] = useState(() => crypto.randomUUID());
  const step = saved?.run === run ? saved.step : 0;
  return {
    step,
    next: () => navigate('/setup', { state: { run, step: step + 1 } satisfies StepState }),
    goBackTo: (target: number) => { if (target < step) navigate(target - step); },
  };
}
