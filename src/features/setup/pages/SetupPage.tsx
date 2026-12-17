import { useRef, type FormEvent } from 'react';
import { ChevronLeftRounded, ChevronRightRounded, LoginRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { FamilyHubBrand } from '../../../components/atoms/FamilyHubBrand';
import { OpenSourceNotice } from '../../../components/atoms/OpenSourceNotice';
import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { FamilyHouse } from '../../../components/organisms/FamilyHouse';
import { DoorPage } from '../../../components/templates/DoorPage';
import { FamilyStep } from '../components/FamilyStep';
import { HouseholdStep } from '../components/HouseholdStep';
import { SetupSteps } from '../components/SetupSteps';
import { SetupSummary } from '../components/SetupSummary';
import { useSetupDraft } from '../hooks/useSetupDraft';

const stepClasses = ['is-home', 'is-family', 'is-ready'];

/** Ersteinrichtung: Aus den Eingaben entsteht Fenster für Fenster das Haus der Familie. */
export function SetupPage() {
  const draft = useSetupDraft();
  const { step, members, pending, removing } = draft;
  const moved = useRef(false);
  if (step > 0) moved.current = true;
  const last = step === 2;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (last) draft.finish();
    else draft.next();
  };
  return (
    <DoorPage guest className={`is-setup ${stepClasses[step]}`}>
      <FamilyHouse members={members} name={draft.household.name} selected={step === 1 ? members.indexOf(draft.open) : undefined} open={last} />
      <form className="fh-door-card is-form" noValidate onSubmit={submit}>
        <header><FamilyHubBrand markSize={48} /><SetupSteps step={step} /></header>
        {step === 0 && <HouseholdStep draft={draft} focusTitle={moved.current} />}
        {step === 1 && <FamilyStep draft={draft} />}
        {last && <SetupSummary draft={draft} />}
        <div className="fh-door-actions">
          {step > 0 && !pending && <Button className="fh-door-quiet" startIcon={<ChevronLeftRounded />} onClick={() => draft.goBackTo(step - 1)}>Zurück</Button>}
          {last
            ? <Button className="fh-door-cta" type="submit" variant="contained" disabled={pending} startIcon={!pending && <LoginRounded />}>{pending ? 'Wird eingerichtet …' : draft.failure !== null ? 'Nochmal' : 'Einziehen'}</Button>
            : <Button className="fh-door-cta" type="submit" variant="contained" endIcon={<ChevronRightRounded />}>Weiter</Button>}
        </div>
        <OpenSourceNotice />
      </form>
      <DeferredToast deferred={removing} message={removing.pending && <><strong>{removing.pending.name.trim() || 'Die Person'}</strong> ist ausgezogen</>} />
    </DoorPage>
  );
}
