import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowBackIosNewRounded, ArrowForwardRounded, VisibilityOffOutlined, VisibilityOutlined } from '@mui/icons-material';
import { CircularProgress, IconButton } from '@mui/material';
import { KeepSignedIn } from '../../../components/atoms/KeepSignedIn';
import { LeafShadow } from '../../../components/atoms/LeafShadow';
import { OpenSourceNotice } from '../../../components/atoms/OpenSourceNotice';
import { WritingGap } from '../../../components/molecules/WritingGap';
import type { AuthProfile } from '../types/auth';
import { readDoorMemory } from '../utils/doorMemory';
import { completedName, nameRest, profileByName } from '../utils/loginName';

interface LoginSentenceProps {
  profiles: AuthProfile[];
  pending: boolean;
  /** Meldung von außen, etwa „Das hat nicht gepasst.“ */
  error: string | null;
  onBack: () => void;
  /** Die Namen fehlen noch, etwa ohne Netz. */
  onRetry: () => void;
  /** Beim Weitertippen verschwindet die Meldung. */
  onEdit: () => void;
  onSubmit: (profile: AuthProfile, secret: string, remember: boolean) => void;
}

/** „Ich bin Jonas, mein Passwort ist …“: Das Handy darf beide Lücken auf einmal ausfüllen. */
export function LoginSentence({ profiles, pending, error, onBack, onRetry, onEdit, onSubmit }: LoginSentenceProps) {
  const [name, setName] = useState(() => readDoorMemory().name ?? '');
  const [secret, setSecret] = useState('');
  const [remember, setRemember] = useState(true);
  const [visible, setVisible] = useState(false);
  const [missing, setMissing] = useState<string | null>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const secretField = useRef<HTMLInputElement>(null);
  const profile = profileByName(profiles, name);
  const child = profile?.role === 'CHILD';
  const open = profile !== null && !profile.requiresSecret;
  const message = missing ?? error;

  // Noch im selben Tippen, sonst öffnet das iPhone keine Tastatur.
  useLayoutEffect(() => { (readDoorMemory().name ? secretField : nameField).current?.focus(); }, []);
  useLayoutEffect(() => {
    if (!error) return;
    secretField.current?.focus();
    secretField.current?.select();
  }, [error]);

  const edited = () => {
    setMissing(null);
    if (error) onEdit();
  };
  const finishName = () => setName(completedName(profiles, name));
  const onNameKey = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || !secretField.current) return;
    event.preventDefault();
    finishName();
    secretField.current.focus();
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (profiles.length === 0) return onRetry();
    const person = profileByName(profiles, completedName(profiles, name));
    if (!person) {
      setMissing(name.trim() ? 'Diesen Namen kenne ich hier nicht.' : 'Wie heißt du?');
      nameField.current?.focus();
    } else if (person.requiresSecret && !secret) {
      setMissing(person.role === 'CHILD' ? 'Deine PIN fehlt noch.' : 'Dein Passwort fehlt noch.');
      secretField.current?.focus();
    } else {
      setMissing(null);
      onSubmit(person, person.requiresSecret ? secret : '', remember);
    }
  };

  return (
    <section className="fh-frontdoor">
      <form className="fh-sentence" noValidate aria-label="Anmelden" onSubmit={submit}>
        <LeafShadow />
        <IconButton className="fh-sentence-back" aria-label="Zurück zur Tür" onClick={onBack}><ArrowBackIosNewRounded /></IconButton>
        <div className="fh-sentence-text">
          <div>Ich bin <WritingGap ref={nameField} name="username" autoComplete="username" autoCapitalize="words" autoCorrect="off" spellCheck={false} enterKeyHint={open ? 'go' : 'next'} aria-label="Dein Name" maxLength={80} value={name} rest={nameRest(profiles, name)} readOnly={pending} onChange={event => { setName(event.target.value); edited(); }} onBlur={finishName} onKeyDown={onNameKey} />{open ? '.' : ','}</div>
          {!open && <>
            <label htmlFor="fh-sentence-secret">{child ? 'meine PIN ist' : 'mein Passwort ist'}</label>
            <div className="fh-sentence-secret">
              <input ref={secretField} id="fh-sentence-secret" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" inputMode={child ? 'numeric' : undefined} maxLength={child ? 8 : 128} aria-invalid={Boolean(message)} aria-describedby="fh-sentence-error" value={secret} readOnly={pending} onChange={event => { setSecret(event.target.value); edited(); }} />
              <IconButton aria-pressed={visible} aria-label={`${child ? 'PIN' : 'Passwort'} ${visible ? 'verbergen' : 'anzeigen'}`} onClick={() => setVisible(!visible)}>{visible ? <VisibilityOffOutlined /> : <VisibilityOutlined />}</IconButton>
            </div>
          </>}
        </div>
        <p id="fh-sentence-error" className="fh-sentence-error" role="alert">{message}</p>
        <div className="fh-sentence-row">
          <KeepSignedIn checked={remember} disabled={pending} onChange={setRemember} />
          <IconButton className="fh-sentence-go" type="submit" disabled={pending} aria-label="Anmelden">{pending ? <CircularProgress size={24} color="inherit" /> : <ArrowForwardRounded />}</IconButton>
        </div>
        <OpenSourceNotice short />
      </form>
    </section>
  );
}
