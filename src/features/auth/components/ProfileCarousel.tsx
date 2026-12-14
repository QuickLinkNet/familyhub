import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowBackIosNewRounded, ArrowForwardIosRounded } from '@mui/icons-material';
import { Box, IconButton } from '@mui/material';
import { ProfileCard } from './ProfileCard';
import type { AuthProfile } from '../types/auth';

interface ProfileCarouselProps {
  profiles: AuthProfile[];
  selectedId: string;
  disabled?: boolean;
  onSelect: (profileId: string) => void;
  onKeyDown: (index: number, event: KeyboardEvent<HTMLButtonElement>) => void;
}

export function ProfileCarousel({ profiles, selectedId, disabled = false, onSelect, onKeyDown }: ProfileCarouselProps) {
  const selectedIndex = Math.max(0, profiles.findIndex(profile => profile.id === selectedId));
  const startX = useRef<number | null>(null);
  const move = (direction: number) => {
    const next = (selectedIndex + direction + profiles.length) % profiles.length;
    onSelect(profiles[next].id);
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => { startX.current = event.clientX; };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (startX.current === null || Math.abs(event.clientX - startX.current) < 28) return;
    move(event.clientX < startX.current ? 1 : -1);
    startX.current = null;
  };
  if (!profiles.length) return null;
  const previous = profiles[(selectedIndex - 1 + profiles.length) % profiles.length];
  const current = profiles[selectedIndex];
  const next = profiles[(selectedIndex + 1) % profiles.length];
  return <Box className={`fh-login-carousel ${profiles.length === 1 ? 'is-single' : ''}`} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
    <IconButton className="fh-login-carousel-arrow previous" aria-label="Vorheriges Profil" disabled={disabled} onClick={() => move(-1)}><ArrowBackIosNewRounded /></IconButton>
    <Box className="fh-login-carousel-track">
      {profiles.length > 1 && <ProfileCard profile={previous} selected={false} side disabled={disabled} onSelect={() => move(-1)} tabIndex={-1} />}
      <ProfileCard profile={current} selected={current.id === selectedId} disabled={disabled} onSelect={() => onSelect(current.id)} onKeyDown={event => onKeyDown(selectedIndex, event)} />
      {profiles.length > 1 && <ProfileCard profile={next} selected={false} side disabled={disabled} onSelect={() => move(1)} tabIndex={-1} />}
    </Box>
    <IconButton className="fh-login-carousel-arrow next" aria-label="Nächstes Profil" disabled={disabled} onClick={() => move(1)}><ArrowForwardIosRounded /></IconButton>
    <Box className="fh-login-dots" aria-hidden="true">{profiles.map((profile, index) => <Box component="span" key={profile.id} className={index === selectedIndex && selectedId ? 'is-active' : undefined} />)}</Box>
  </Box>;
}
