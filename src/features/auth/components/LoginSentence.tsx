import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { ArrowBackIosNewRounded, ArrowForwardRounded, VisibilityOffOutlined, VisibilityOutlined } from '@mui/icons-material';
import { CircularProgress, IconButton } from '@mui/material';
import { KeepSignedIn } from '../../../components/atoms/KeepSignedIn';
import { LeafShadow } from '../../../components/atoms/LeafShadow';
import { OpenSourceNotice } from '../../../components/atoms/OpenSourceNotice';
import { ChosenPerson } from '../../../components/molecules/ChosenPerson';
import { PersonSeals } from '../../../components/molecules/PersonSeals';
import { callNames, firstName } from '../../../utils/callName';
import type { AuthProfile } from '../types/auth';
import { readDoorMemory } from '../utils/doorMemory';

interface LoginSentenceProps {
  profiles: AuthProfile[];
  loading: boolean;
  pending: boolean;
  /** Meldung von außen, etwa „Das hat nicht gepasst.“ */
  error: string | null;
  onBack: () => void;
  /** Die Profile fehlen noch, etwa ohne Netz. */
  onRetry: () => void;
  /** Beim Weitertippen verschwindet die Meldung. */
  onEdit: () => void;
  onSubmit: (profile: AuthProfile, secret: string, remember: boolean) => void;
}

/** „Ich bin Jonas, mein Passwort ist …“: Den Namen antippen, das Passwort darf das Handy einsetzen. */
export function LoginSentence({ profiles, loading, pending, error, onBack, onRetry, onEdit, onSubmit }: LoginSentenceProps) {
  const [remembered] = useState(() => readDoorMemory().name);
  /** `undefined`: noch nichts angetippt, `null`: Auswahl wieder geöffnet. */
  const [picked, setPicked] = useState<string | null>();
  const [before, setBefore] = useState<string>();
  const [secret, setSecret] = useState('');
  const [remember, setRemember] = useState(true);
  const [visible, setVisible] = useState(false);
  const [missing, setMissing] = useState<string | null>(null);
  const secretField = useRef<HTMLInputElement>(null);
  const known = profiles.find(person => person.name === remembered) ?? (profiles.length === 1 ? profiles[0] : null);
  const profile = picked === undefined ? known : profiles.find(person => person.id === picked) ?? null;
  // Solange die Profile laden, steht der gemerkte Name schon da.
  const fullName = profile?.name ?? (picked === undefined && profiles.length === 0 ? remembered : undefined);
  const child = profile?.role === 'CHILD';
  const open = profile !== null && !profile.requiresSecret;
  const message = missing ?? error;

  // Noch im selben Tippen, sonst öffnet das iPhone keine Tastatur.
  useLayoutEffect(() => { secretField.current?.focus(); }, []);
  useLayoutEffect(() => {
    if (!error) return;
    secretField.current?.focus();
    secretField.current?.select();
  }, [error]);

  const edited = () => {
    setMissing(null);
    if (error) onEdit();
  };
  const pick = (id: string) => {
    flushSync(() => { setPicked(id); edited(); });
    secretField.current?.focus();
  };
  const change = () => {
    setBefore(profile?.id);
    setPicked(null);
    setSecret('');
    setVisible(false);
    edited();
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (profiles.length === 0) return onRetry();
    if (!profile) return;
    if (profile.requiresSecret && !secret) {
      setMissing(child ? 'Deine PIN fehlt noch.' : 'Dein Passwort fehlt noch.');
      secretField.current?.focus();
      return;
    }
    setMissing(null);
    onSubmit(profile, profile.requiresSecret ? secret : '', remember);
  };

  return (
    <section className="fh-frontdoor">
      <form className="fh-sentence" noValidate aria-label="Anmelden" onSubmit={submit}>
        <LeafShadow />
        <IconButton className="fh-sentence-back" aria-label="Zurück zur Tür" onClick={onBack}><ArrowBackIosNewRounded /></IconButton>
        <div className="fh-sentence-text">
          <div>Ich bin {fullName ? <><ChosenPerson key={fullName} name={profile ? callNames(profiles).get(profile.id) ?? fullName : firstName(fullName)} disabled={pending} onChange={profiles.length > 1 ? change : undefined} />{open ? '.' : ','}</> : '…'}</div>
          {fullName && !open && <>
            <label htmlFor="fh-sentence-secret">{child ? 'meine PIN ist' : 'mein Passwort ist'}</label>
            <div className="fh-sentence-secret">
              {/* Der Passwort-Manager braucht den Namen dazu, zu sehen ist er schon im Satz. */}
              <input className="fh-visually-hidden" name="username" autoComplete="username" value={fullName} readOnly tabIndex={-1} aria-hidden="true" />
              <input ref={secretField} id="fh-sentence-secret" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" inputMode={child ? 'numeric' : undefined} maxLength={child ? 8 : 128} aria-invalid={Boolean(message)} aria-describedby="fh-sentence-error" value={secret} readOnly={pending} onChange={event => { setSecret(event.target.value); edited(); }} />
              <IconButton aria-pressed={visible} aria-label={`${child ? 'PIN' : 'Passwort'} ${visible ? 'verbergen' : 'anzeigen'}`} onClick={() => setVisible(!visible)}>{visible ? <VisibilityOffOutlined /> : <VisibilityOutlined />}</IconButton>
            </div>
          </>}
        </div>
        {!fullName && <PersonSeals label="Wer bist du?" people={profiles} loading={loading} focusId={before} onPick={pick} />}
        <p id="fh-sentence-error" className="fh-sentence-error" role="alert">{message}</p>
        {fullName ? (
          <div className="fh-sentence-row">
            <KeepSignedIn checked={remember} disabled={pending} onChange={setRemember} />
            <IconButton className="fh-sentence-go" type="submit" disabled={pending} aria-label="Anmelden">{pending ? <CircularProgress size={24} color="inherit" /> : <ArrowForwardRounded />}</IconButton>
          </div>
        ) : !loading && profiles.length === 0 && <button type="button" className="fh-fd-link" onClick={onRetry}>Noch einmal versuchen</button>}
        <OpenSourceNotice short />
      </form>
    </section>
  );
}
