import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { WbSunnyRounded } from '@mui/icons-material';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../../../services/apiClient';
import { OpenSourceNotice } from '../../../components/atoms/OpenSourceNotice';
import { useAppearance } from '../../../app/providers/AppearanceProvider';
import { HillScene } from '../../../components/organisms/HillScene';
import { isTouchDevice } from '../../../utils/deviceLabel';
import { useAuthProfiles, useLogin } from '../hooks/useAuth';
import { useDoorPassage } from './DoorPassage';
import { LoginCard } from './LoginCard';
import { LoginFeatureStrip } from './LoginFeatureStrip';
import { LoginHeader } from './LoginHeader';
import { ProfilePicker } from './ProfilePicker';

/** Login auf Tablet und Desktop: Profil antippen, Passwort oder PIN eingeben. */
export function ProfileLogin() {
  const profiles = useAuthProfiles();
  const login = useLogin();
  const { hold, release } = useDoorPassage();
  const navigate = useNavigate();
  const location = useLocation();
  const { effectiveScheme } = useAppearance();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedId, setSelectedId] = useState('');
  const [secret, setSecret] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const selected = useMemo(() => profiles.data?.find(profile => profile.id === selectedId) ?? null, [profiles.data, selectedId]);
  const evening = effectiveScheme === 'dark' || effectiveScheme === 'night';
  const dateLabel = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  useEffect(() => release, [release]);

  useEffect(() => {
    if (selectedId === '' && profiles.data?.length === 1) setSelectedId(profiles.data[0].id);
  }, [profiles.data, selectedId]);

  useEffect(() => {
    if (selected?.requiresSecret) inputRef.current?.focus();
  }, [selected?.id, selected?.requiresSecret]);

  useEffect(() => {
    if (error && selected?.requiresSecret) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [error, selected?.requiresSecret]);

  const selectProfile = (profileId: string) => {
    setSelectedId(profileId);
    setSecret('');
    setError(null);
  };

  const onProfileKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const list = profiles.data ?? [];
    if (!list.length) return;
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (direction) {
      event.preventDefault();
      selectProfile(list[(index + direction + list.length) % list.length].id);
    } else if (event.key === 'Enter' && selected?.requiresSecret) {
      event.preventDefault();
      inputRef.current?.focus();
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected) {
      setError('Bitte zuerst ein Familienprofil auswählen.');
      return;
    }
    setError(null);
    /** Am Kindertablet folgt das eigene Symbol, dann war das die letzte PIN. */
    const offerIcon = selected.role === 'CHILD' && remember && isTouchDevice();
    if (offerIcon) hold();
    try {
      await login.mutateAsync({ memberId: selected.id, secret, remember });
      const target = (location.state as { from?: string } | null)?.from ?? '/';
      navigate(offerIcon ? '/start' : target, { replace: true });
    } catch (cause) {
      release();
      setError(cause instanceof ApiError ? cause.message : 'Das hat nicht gepasst. Versuch es nochmal.');
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  };

  return <Box className="fh-login-page" component="main">
    <HillScene cottage />
    <Box className="fh-login-page-content">
      <Box className="fh-login-panel" component="form" onSubmit={submit} aria-labelledby="familyhub-login-title">
        <LoginHeader dateLabel={dateLabel} evening={evening} />
        <Typography id="familyhub-login-title" className="fh-visually-hidden">Familienprofil auswählen</Typography>
        {profiles.isError ? <Box className="fh-login-empty" role="alert"><Typography>Die Familienprofile konnten nicht geladen werden.</Typography><Button type="button" variant="outlined" onClick={() => profiles.refetch()}>Erneut versuchen</Button></Box> : profiles.data?.length === 0 && !profiles.isLoading ? <Box className="fh-login-empty"><WbSunnyRounded className="fh-login-empty-icon" aria-hidden="true" /><Typography>Es wurden noch keine aktiven Familienprofile gefunden.</Typography></Box> : <ProfilePicker profiles={profiles.data ?? []} selectedId={selectedId} loading={profiles.isLoading} disabled={login.isPending} onSelect={selectProfile} onKeyDown={onProfileKeyDown} />}
        <LoginCard profile={selected} secret={secret} error={error} pending={login.isPending} inputRef={inputRef} remember={remember} onSecretChange={setSecret} onRememberChange={setRemember} />
        <LoginFeatureStrip />
        <Stack className="fh-login-legal" alignItems="center"><OpenSourceNotice /></Stack>
      </Box>
    </Box>
  </Box>;
}
