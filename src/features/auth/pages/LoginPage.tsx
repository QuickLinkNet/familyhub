import { UndoToast } from '../../../components/molecules/UndoToast';
import { useSetupNotice } from '../../setup/hooks/useSetup';
import { PhoneLogin } from '../components/PhoneLogin';
import { ProfileLogin } from '../components/ProfileLogin';
import { usePhone } from '../hooks/usePasskeys';

/** Am Handy die Haustür, auf Tablet und Desktop die Profile. */
export function LoginPage() {
  const phone = usePhone();
  const setupNotice = useSetupNotice();
  return <>
    <UndoToast message={setupNotice} />
    {phone ? <PhoneLogin /> : <ProfileLogin />}
  </>;
}
