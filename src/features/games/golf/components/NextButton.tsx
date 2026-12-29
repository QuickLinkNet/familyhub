import { ArrowForwardRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useEffect, useRef } from 'react';

/** „Weiter“. Mit `afterMs` geht es auch ohne Tippen weiter, damit niemand auf ein liegen gelassenes Tablet wartet. */
export function NextButton({ label, afterMs, onNext }: { label: string; afterMs?: number; onNext: () => void }) {
  const latest = useRef(onNext);
  useEffect(() => { latest.current = onNext; });
  useEffect(() => {
    if (!afterMs) return undefined;
    const timer = window.setTimeout(() => latest.current(), afterMs);
    return () => window.clearTimeout(timer);
  }, [afterMs]);
  return <Button variant="contained" size="large" endIcon={<ArrowForwardRounded />} onClick={onNext}>{label}</Button>;
}
