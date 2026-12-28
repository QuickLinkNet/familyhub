import { useMediaQuery, useTheme } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../../../services/apiClient';
import { suggestedDeviceLabel } from '../../../utils/deviceLabel';
import { deletePasskey, getPasskeyCreationOptions, getPasskeyLoginOptions, getPasskeys, loginWithPasskey, savePasskey } from '../api/passkeyApi';
import { readDoorMemory, rememberAtDoor } from '../utils/doorMemory';
import { answerWithPasskey, canUsePasskeys, createPasskey, isPasskeyCancel } from '../utils/webauthn';
import { useSignedIn } from './useAuth';

const passkeysKey = ['passkeys'] as const;

/** Die Haustür mit Finger gibt es nur am Handy. */
export const usePhone = () => useMediaQuery(useTheme().breakpoints.down('sm'), { noSsr: true });

/** `undefined`, solange das Gerät noch nicht geantwortet hat. */
export const usePasskeySupport = () => useQuery({ queryKey: ['passkey-support'], queryFn: canUsePasskeys, staleTime: Infinity }).data;

/** Soll dieses Handy nach dem Anmelden den Finger anlernen? Nur einmal, nur am Handy. */
export const useFingerOffer = () => {
  const phone = usePhone();
  const supported = usePasskeySupport();
  return () => {
    const { passkeyId, fingerDeclined } = readDoorMemory();
    return phone && supported === true && !passkeyId && !fingerDeclined;
  };
};

export const usePasskeys = (enabled: boolean) => useQuery({ queryKey: passkeysKey, queryFn: ({ signal }) => getPasskeys(signal), enabled });

/** Fingerabdruck auf diesem Handy einrichten. */
export const useAddPasskey = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () => savePasskey(await createPasskey(await getPasskeyCreationOptions())),
    onSuccess: ({ id }) => {
      rememberAtDoor({ passkeyId: id, fingerDeclined: false });
      return client.invalidateQueries({ queryKey: passkeysKey });
    }
  });
};

export const useRemovePasskey = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deletePasskey,
    onSuccess: () => {
      rememberAtDoor({ passkeyId: undefined, fingerDeclined: true });
      return client.invalidateQueries({ queryKey: passkeysKey });
    }
  });
};

/** Tür mit dem Finger öffnen. Kennt der Server den Schlüssel nicht mehr, vergisst ihn auch das Handy. */
export const usePasskeyLogin = () => {
  const signedIn = useSignedIn();
  return useMutation({
    mutationFn: async () => loginWithPasskey(await answerWithPasskey(await getPasskeyLoginOptions(), readDoorMemory().passkeyId ?? ''), suggestedDeviceLabel()),
    onSuccess: signedIn,
    onError: cause => { if (isPasskeyGone(cause)) rememberAtDoor({ passkeyId: undefined }); }
  });
};

export const isPasskeyGone = (cause: unknown) => cause instanceof ApiError && cause.code === 'PASSKEY_UNKNOWN';

export function passkeyMessage(cause: unknown) {
  if (isPasskeyCancel(cause)) return 'Nicht erkannt. Tippe noch einmal auf die Tür.';
  return cause instanceof ApiError ? cause.message : 'Das hat nicht geklappt. Versuch es noch einmal.';
}
