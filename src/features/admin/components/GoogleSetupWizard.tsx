import { InfoOutlined, LockOutlined, OpenInNewRounded, WarningAmberRounded } from '@mui/icons-material';
import { Button, TextField } from '@mui/material';
import { useState } from 'react';
import { CopyField } from '../../../components/molecules/CopyField';
import { FormField } from '../../../components/molecules/FormField';
import { SecretInput } from '../../../components/molecules/SecretInput';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { googleSetupSteps as steps } from '../data/googleSetupSteps';
import { useConfigureGoogle } from '../hooks/useGoogleCalendar';

interface GoogleSetupWizardProps {
  callbackUrl: string;
  /** Startet beim letzten Schritt, wenn schon alles eingerichtet war. */
  startAtEnd: boolean;
  onClose: () => void;
  onSaved: () => void;
}

/** Google einrichten, ein Schritt je Ansicht. Eingaben bleiben beim Blättern erhalten. */
export function GoogleSetupWizard({ callbackUrl, startAtEnd, onClose, onSaved }: GoogleSetupWizardProps) {
  const last = steps.length - 1;
  const [index, setIndex] = useState(startAtEnd ? last : 0);
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const configure = useConfigureGoogle();
  const step = steps[index];
  const copies = step.copy === 'callback' ? [{ label: 'Weiterleitungs-URI', value: callbackUrl }] : step.copy;
  const complete = clientId.trim() !== '' && clientSecret.trim() !== '';
  const submit = () => {
    if (index < last) return setIndex(index + 1);
    if (complete && !configure.isPending) configure.mutate({ clientId: clientId.trim(), clientSecret: clientSecret.trim() }, { onSuccess: onSaved });
    return undefined;
  };
  return (
    <ResponsiveDialog
      open
      eyebrow={`Google einrichten · Schritt ${index + 1} von ${steps.length}`}
      title={step.title}
      error={configure.isError ? errorMessage(configure.error, 'Die Zugangsdaten konnten nicht gespeichert werden.') : null}
      onClose={configure.isPending ? () => undefined : onClose}
      onSubmit={submit}
      actions={<>
        {index > 0 && <Button className="is-start" variant="outlined" disabled={configure.isPending} onClick={() => { configure.reset(); setIndex(index - 1); }}>Zurück</Button>}
        <Button type="submit" variant="contained" disabled={index === last && (!complete || configure.isPending)}>{index < last ? 'Weiter' : configure.isPending ? 'Speichert …' : 'Sicher speichern'}</Button>
      </>}
    >
      <div className="fh-steps" aria-hidden="true">{steps.map((item, at) => <i key={item.title} className={at < index ? 'is-done' : at === index ? 'is-now' : undefined} />)}</div>
      <p className="fh-dialog-text">{step.text}</p>
      {copies?.map(copy => <FormField key={copy.label} label={copy.label}><CopyField {...copy} /></FormField>)}
      {step.link && <Button variant="outlined" fullWidth startIcon={<OpenInNewRounded />} href={step.link.href} target="_blank" rel="noreferrer">{step.link.label}</Button>}
      {index === last && <>
        <FormField label="Client-ID" htmlFor="google-client-id"><TextField id="google-client-id" fullWidth autoComplete="off" placeholder="….apps.googleusercontent.com" value={clientId} onChange={event => setClientId(event.target.value)} /></FormField>
        <FormField label="Client-Secret" htmlFor="google-client-secret"><SecretInput id="google-client-secret" kind="Client-Secret" value={clientSecret} onChange={event => setClientSecret(event.target.value)} /></FormField>
        <p className="fh-form-hint"><LockOutlined aria-hidden="true" /> Beides wird verschlüsselt gespeichert.</p>
      </>}
      {step.hint && <p className="fh-form-hint"><InfoOutlined aria-hidden="true" /> {step.hint}</p>}
      {step.warning && <p className="fh-form-hint is-warning"><WarningAmberRounded aria-hidden="true" /> {step.warning}</p>}
    </ResponsiveDialog>
  );
}
