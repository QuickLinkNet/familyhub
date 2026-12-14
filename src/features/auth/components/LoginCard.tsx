import { useState, type RefObject } from 'react';
import { LockRounded, LoginRounded, VisibilityOffRounded, VisibilityRounded } from '@mui/icons-material';
import { Box, Button, Card, CardContent, CircularProgress, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { resolveMemberColor } from '../../../theme/memberPalette';
import type { AuthProfile } from '../types/auth';

interface LoginCardProps {
  profile: AuthProfile | null;
  secret: string;
  error: string | null;
  pending: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
  onSecretChange: (value: string) => void;
}

export function LoginCard({ profile, secret, error, pending, inputRef, onSecretChange }: LoginCardProps) {
  const [visible, setVisible] = useState(false);
  const requiresSecret = Boolean(profile?.requiresSecret);
  const label = profile?.role === 'CHILD' ? 'Deine PIN' : 'Dein Passwort';
  const visibilityLabel = profile?.role === 'CHILD' ? 'PIN' : 'Passwort';
  return <Card className="fh-login-auth-card" component="section" aria-label="Anmeldung">
    <CardContent>
      {profile && <Stack className="fh-login-selected-profile" direction="row" alignItems="center" justifyContent="center" gap={1.25}>
        <MemberAvatar name={profile.name} color={resolveMemberColor(profile)} sx={{ width: 42, height: 42 }} />
        <Typography fontWeight={800}>{profile.name}</Typography>
      </Stack>}
      {error && <Typography className="fh-login-error" role="alert">{error}</Typography>}
      {!profile && <Typography className="fh-login-hint">Tippe zuerst auf dein Profil.</Typography>}
      {requiresSecret && <Box className="fh-login-secret-group">
        <Typography className="fh-login-secret-label" component="label" htmlFor="familyhub-secret"><LockRounded />{label}</Typography>
        <TextField
          id="familyhub-secret"
          className="fh-login-secret-field"
          error={Boolean(error)}
          inputRef={inputRef}
          autoFocus
          type={visible ? 'text' : 'password'}
          value={secret}
          onChange={event => onSecretChange(profile?.role === 'CHILD' ? event.target.value.replace(/\D/g, '').slice(0, 8) : event.target.value.slice(0, 128))}
          disabled={pending}
          autoComplete="current-password"
          inputProps={profile?.role === 'CHILD' ? { inputMode: 'numeric', maxLength: 8, 'aria-label': 'Deine PIN' } : { maxLength: 128, 'aria-label': 'Dein Passwort' }}
          InputProps={{
            endAdornment: <InputAdornment position="end"><IconButton className="fh-login-eye" type="button" aria-pressed={visible} aria-label={visible ? `${visibilityLabel} verbergen` : `${visibilityLabel} anzeigen`} onClick={() => setVisible(value => !value)}><>{visible ? <VisibilityOffRounded /> : <VisibilityRounded />}</></IconButton></InputAdornment>
          }}
        />
      </Box>}
      <Button className="fh-login-submit" type="submit" variant="contained" disabled={!profile || pending} startIcon={pending ? <CircularProgress size={22} color="inherit" /> : <LoginRounded />}>
        {pending ? 'Wird geöffnet …' : 'Jetzt starten'}
      </Button>
    </CardContent>
  </Card>;
}
