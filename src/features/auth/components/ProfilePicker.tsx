import type { KeyboardEvent } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { ProfileCard, ProfileSkeleton } from './ProfileCard';
import { ProfileCarousel } from './ProfileCarousel';
import type { AuthProfile } from '../types/auth';

interface ProfilePickerProps {
  profiles: AuthProfile[];
  selectedId: string;
  loading?: boolean;
  disabled?: boolean;
  onSelect: (profileId: string) => void;
  onKeyDown: (index: number, event: KeyboardEvent<HTMLButtonElement>) => void;
}

export function ProfilePicker({ profiles, selectedId, loading = false, disabled = false, onSelect, onKeyDown }: ProfilePickerProps) {
  const carousel = useMediaQuery('(max-width:1099px)');
  return <Box className="fh-login-picker" role="radiogroup" aria-label="Familienprofil auswählen">
    {loading ? <Box className="fh-login-profile-grid" aria-label="Familienprofile werden geladen">{Array.from({ length: 5 }, (_, index) => <ProfileSkeleton key={index} />)}</Box> : carousel ? <ProfileCarousel profiles={profiles} selectedId={selectedId} disabled={disabled} onSelect={onSelect} onKeyDown={onKeyDown} /> : <Box className="fh-login-profile-grid">
      {profiles.map((profile, index) => <ProfileCard key={profile.id} profile={profile} selected={profile.id === selectedId} disabled={disabled} tabIndex={selectedId ? (profile.id === selectedId ? 0 : -1) : index === 0 ? 0 : -1} onSelect={() => onSelect(profile.id)} onKeyDown={event => onKeyDown(index, event)} />)}
    </Box>}
  </Box>;
}
