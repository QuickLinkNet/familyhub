import { useEffect, useState } from 'react';
import { FrontDoorPage } from '../../../components/templates/FrontDoorPage';
import { ApiError } from '../../../services/apiClient';
import { isAppleMobile, suggestedDeviceLabel } from '../../../utils/deviceLabel';
import { useAuthProfiles, useLogin } from '../hooks/useAuth';
import { isPasskeyGone, passkeyMessage, useFingerOffer, usePasskeyLogin } from '../hooks/usePasskeys';
import type { AuthProfile } from '../types/auth';
import { readDoorMemory, rememberAtDoor } from '../utils/doorMemory';
import { useDoorPassage } from './DoorPassage';
import { FingerEnrollment } from './FingerEnrollment';
import { LoginSentence } from './LoginSentence';

function loginMessage(cause: unknown) {
  if (!(cause instanceof ApiError)) return 'Keine Verbindung. Versuch es gleich noch einmal.';
  return cause.code === 'INVALID_CREDENTIALS' ? 'Das hat nicht gepasst. Versuch es nochmal.' : cause.message;
}

/** Login am Handy (Spec 08, Abschnitt 9): Finger auf die Tür oder ein Satz mit Passwort. */
export function PhoneLogin() {
  const profiles = useAuthProfiles();
  const login = useLogin();
  const finger = usePasskeyLogin();
  const offerFinger = useFingerOffer();
  const { hold, release, pass } = useDoorPassage();
  const [step, setStep] = useState<'door' | 'sentence'>('door');
  /** Wer gerade hereinkommt und vorher noch den Finger anlernen darf. */
  const [newcomer, setNewcomer] = useState<string | null>(null);
  const hasFinger = Boolean(readDoorMemory().passkeyId);

  useEffect(() => release, [release]);

  const touchDoor = () => {
    if (!hasFinger) return setStep('sentence');
    hold();
    finger.mutate(undefined, {
      onSuccess: session => pass(session.user?.name ?? ''),
      onError: cause => {
        release();
        if (isPasskeyGone(cause)) setStep('sentence');
      }
    });
  };
  const speak = (profile: AuthProfile, secret: string, remember: boolean) => {
    hold();
    login.mutate({ memberId: profile.id, secret, remember, passkeyId: readDoorMemory().passkeyId, deviceLabel: suggestedDeviceLabel() }, {
      onSuccess: () => {
        rememberAtDoor({ name: remember ? profile.name : undefined });
        if (remember && offerFinger()) setNewcomer(profile.name);
        else pass(profile.name);
      },
      onError: release
    });
  };
  const forgetErrors = () => {
    login.reset();
    finger.reset();
  };
  const back = () => {
    forgetErrors();
    setStep('door');
  };

  if (newcomer !== null) return <FingerEnrollment name={newcomer} onDone={() => pass(newcomer)} />;
  if (step === 'sentence') {
    const error = login.isError ? loginMessage(login.error)
      : profiles.isError ? 'Keine Verbindung. Versuch es gleich noch einmal.'
      : isPasskeyGone(finger.error) ? passkeyMessage(finger.error) : null;
    return <LoginSentence profiles={profiles.data ?? []} loading={profiles.isFetching && !profiles.data} pending={login.isPending} error={login.isPending ? null : error} onBack={back} onRetry={() => void profiles.refetch()} onEdit={forgetErrors} onSubmit={speak} />;
  }
  const openLabel = isAppleMobile() ? 'Zum Öffnen tippen' : 'Finger auflegen';
  return (
    <FrontDoorPage
      title="Willkommen"
      accent="zuhause!"
      sign={hasFinger ? 'finger' : 'key'}
      label={hasFinger ? openLabel : 'Aufschließen'}
      busy={finger.isPending}
      error={finger.isError ? passkeyMessage(finger.error) : null}
      onTouch={touchDoor}
    >
      {hasFinger && <button type="button" className="fh-fd-link" onClick={() => setStep('sentence')}>Lieber mit Passwort</button>}
    </FrontDoorPage>
  );
}
