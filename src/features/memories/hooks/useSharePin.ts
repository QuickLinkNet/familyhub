import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import { ApiError } from '../../../services/apiClient';
import { errorMessage } from '../../../utils/errorMessage';

export const isPinRequired = (cause: unknown) => cause instanceof ApiError && cause.code === 'SHARE_PIN_REQUIRED';

/** PIN einer Freigabe: prüfen, Fehlertext vom Server, Pause nach zu vielen Versuchen. */
export function useSharePin<View>(token: string, view: UseQueryResult<View>, unlock: UseMutationResult<View, Error, { token: string; pin: string }>) {
  const [pin, setPin] = useState('');
  const locked = unlock.error instanceof ApiError && unlock.error.status === 429;
  return {
    pin,
    /** Eine neue Eingabe hebt die Sperre des Knopfs wieder auf. */
    change: (value: string) => { setPin(value.replace(/\D/g, '')); if (unlock.isError) unlock.reset(); },
    ready: pin.length >= 4 && !unlock.isPending && !locked,
    pending: unlock.isPending,
    error: unlock.isError ? errorMessage(unlock.error, 'Das hat nicht geklappt. Prüfe deine Internetverbindung.') : null,
    submit: () => unlock.mutate({ token, pin }, { onSuccess: () => setPin('') }),
    /** Abgelaufen oder unbekannt, im Gegensatz zu „kein Netz“. */
    gone: view.error instanceof ApiError && [404, 410].includes(view.error.status),
    offline: view.isError && !view.data,
  };
}

export type SharePin = ReturnType<typeof useSharePin>;
