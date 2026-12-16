import { Box, ButtonBase, useMediaQuery } from '@mui/material';
import { useEffect, useState, type ReactNode } from 'react';

export interface WallSlide { id: string; label: string; content: ReactNode }

const turnMs = 20_000;
const restAfterTouchMs = 60_000;

/** Ein Platz für mehrere Karten: wechselt alle 20 Sekunden, nach einer Berührung erst nach einer Minute. */
export function WallRotator({ slides }: { slides: WallSlide[] }) {
  const still = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [index, setIndex] = useState(0);
  const [touchedAt, setTouchedAt] = useState(0);
  const count = slides.length;
  const active = slides[index % Math.max(1, count)];
  useEffect(() => {
    if (still || count < 2) return undefined;
    const timer = window.setTimeout(() => {
      setTouchedAt(0);
      setIndex(current => (current + 1) % count);
    }, touchedAt ? restAfterTouchMs : turnMs);
    return () => window.clearTimeout(timer);
  }, [index, count, still, touchedAt]);
  if (!active) return null;
  return (
    <Box className="fh-wall-slot" onPointerDown={() => setTouchedAt(Date.now())}>
      <Box key={active.id} className="fh-wall-slide">{active.content}</Box>
      {count > 1 && <Box className="fh-wall-dots">
        {slides.map((slide, position) => <ButtonBase key={slide.id} className={slide.id === active.id ? 'is-active' : undefined} aria-label={`${slide.label} zeigen`} aria-current={slide.id === active.id} onClick={() => setIndex(position)} />)}
      </Box>}
    </Box>
  );
}
