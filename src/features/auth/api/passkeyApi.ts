import { apiDelete, apiGet, apiPost, setCsrfToken } from '../../../services/apiClient';
import type { AuthSession } from '../types/auth';
import type { Passkey, PasskeyAnswer, PasskeyCreation, PasskeyCreationOptions, PasskeyRequestOptions } from '../types/passkey';

export const getPasskeys = (signal?: AbortSignal) => apiGet<Passkey[]>('/auth/passkeys', signal);
export const getPasskeyCreationOptions = () => apiPost<PasskeyCreationOptions>('/auth/passkeys/options', {});
export const savePasskey = (creation: PasskeyCreation) => apiPost<{ id: string }>('/auth/passkeys', creation);
export const deletePasskey = (id: string) => apiDelete<void>(`/auth/passkeys/${encodeURIComponent(id)}`);
export const getPasskeyLoginOptions = () => apiPost<PasskeyRequestOptions>('/auth/passkeys/login-options', {});

export async function loginWithPasskey(answer: PasskeyAnswer, deviceLabel: string): Promise<AuthSession> {
  const session = await apiPost<AuthSession>('/auth/passkeys/login', { ...answer, deviceLabel });
  setCsrfToken(session.csrfToken);
  return session;
}
