import { useState, type RefObject } from 'react';
import { LockOutlined, LoginRounded, VisibilityOffRounded, VisibilityRounded } from '@mui/icons-material';
import { Box, Button, Card, CardContent, CircularProgress, IconButton, TextField, Typography } from '@mui/material';
import { KeepSignedIn } from '../../../components/atoms/KeepSignedIn';
import { noSecretSuggestions } from '../../../components/molecules/SecretInput';
import type { AuthProfile } from '../types/auth';

interface LoginCardProps {
  profile: AuthProfile | null;
  secret: string;
  error: string | null;
  pending: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
  remember: boolean;
  onSecretChange: (value: string) => void;
  onRememberChange: (remember: boolean) => void;
}

export function LoginCard({ profile, secret, error, pending, inputRef, remember, onSecretChange, onRememberChange }: LoginCardProps) {
  const [visible, setVisible] = useState(false);
  const requiresSecret = Boolean(profile?.requiresSecret);
  const label = profile?.role === 'CHILD' ? 'Deine PIN' : 'Dein Passwort';
  const visibilityLabel = profile?.role === 'CHILD' ? 'PIN' : 'Passwort';
  return <Card className="fh-login-auth-card" component="section" aria-label="Anmeldung">
    <CardContent>
      {!profile && <Typography className="fh-login-hint">Tippe zuerst auf dein Profil.</Typography>}
      {requiresSecret && <Box className="fh-login-secret-group">
        <Typography className="fh-login-secret-label" component="label" htmlFor="familyhub-secret"><LockOutlined />{label}</Typography>
        <Box className="fh-login-field-row">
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
            inputProps={profile?.role === 'CHILD' ? { ...noSecretSuggestions, inputMode: 'numeric', maxLength: 8, 'aria-label': 'Deine PIN' } : { ...noSecretSuggestions, maxLength: 128, 'aria-label': 'Dein Passwort' }}
          />
          <IconButton className="fh-login-eye" type="button" aria-pressed={visible} aria-label={visible ? `${visibilityLabel} verbergen` : `${visibilityLabel} anzeigen`} onClick={() => setVisible(value => !value)} disabled={pending}>
            {visible ? <VisibilityOffRounded /> : <VisibilityRounded />}
          </IconButton>
        </Box>
        {error && <Typography className="fh-login-error" role="alert">{error}</Typography>}
      </Box>}
      {error && !requiresSecret && <Typography className="fh-login-error" role="alert">{error}</Typography>}
      {profile && <KeepSignedIn checked={remember} disabled={pending} onChange={onRememberChange} />}
      <Button className="fh-login-submit" type="submit" variant="contained" disabled={!profile || pending} startIcon={pending ? <CircularProgress size={22} color="inherit" /> : <LoginRounded />}>
        {pending ? 'Wird geöffnet …' : 'Jetzt starten'}
      </Button>
    </CardContent>
  </Card>;
}
