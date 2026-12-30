import { useState, type ReactNode } from 'react';
import { ButtonBase } from '@mui/material';
import { ConfirmDialog } from '../../../components/organisms/ConfirmDialog';
import { useLogout } from '../../auth/hooks/useAuth';

interface KidSwitchButtonProps {
  className: string;
  /** Rufname des angemeldeten Kindes. */
  name: string;
  /** Nur nötig, wenn der Knopf keinen lesbaren Text hat. */
  label?: string;
  children: ReactNode;
}

/** „Profil wechseln“ meldet ab. Kleine Finger tippen oft daneben, deshalb fragt der Knopf vorher nach. */
export function KidSwitchButton({ className, name, label, children }: KidSwitchButtonProps) {
  const logout = useLogout();
  const [asking, setAsking] = useState(false);
  return (
    <>
      <ButtonBase className={className} aria-label={label} aria-haspopup="dialog" onClick={() => setAsking(true)}>{children}</ButtonBase>
      {asking && (
        <ConfirmDialog
          eyebrow="Profil wechseln"
          title={`Nicht ${name}?`}
          text={`Dann wird ${name} hier abgemeldet. Zurück geht es mit der PIN oder deiner eigenen Adresse.`}
          confirmLabel="Abmelden"
          keepLabel={`Ich bin ${name}`}
          pending={logout.isPending}
          onConfirm={() => logout.mutate()}
          onClose={() => setAsking(false)}
        />
      )}
    </>
  );
}
