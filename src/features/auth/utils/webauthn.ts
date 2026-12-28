import type { PasskeyAnswer, PasskeyCreation, PasskeyCreationOptions, PasskeyRequestOptions } from '../types/passkey';

export function bytesFromBase64Url(text: string) {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

export function base64UrlFromBytes(buffer: ArrayBuffer) {
  let binary = '';
  new Uint8Array(buffer).forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Kann dieses Gerät per Finger, Gesicht oder Gerätesperre bestätigen? */
export async function canUsePasskeys() {
  if (!window.isSecureContext || typeof window.PublicKeyCredential === 'undefined') return false;
  try { return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { return false; }
}

/** Legt auf dem Gerät einen Schlüssel an. Das Fenster dazu zeigt das Betriebssystem. */
export async function createPasskey(options: PasskeyCreationOptions): Promise<PasskeyCreation> {
  const credential = await navigator.credentials.create({
    publicKey: { ...options, challenge: bytesFromBase64Url(options.challenge), user: { ...options.user, id: bytesFromBase64Url(options.user.id) } }
  }) as PublicKeyCredential;
  const response = credential.response as AuthenticatorAttestationResponse;
  return { clientDataJSON: base64UrlFromBytes(response.clientDataJSON), attestationObject: base64UrlFromBytes(response.attestationObject) };
}

/** Bestätigt mit dem Schlüssel dieses Geräts. Weil die Kennung bekannt ist, fragt das Handy nicht nach der Person. */
export async function answerWithPasskey(options: PasskeyRequestOptions, passkeyId: string): Promise<PasskeyAnswer> {
  const credential = await navigator.credentials.get({
    publicKey: { ...options, challenge: bytesFromBase64Url(options.challenge), allowCredentials: [{ type: 'public-key', id: bytesFromBase64Url(passkeyId), transports: ['internal'] }] }
  }) as PublicKeyCredential;
  const response = credential.response as AuthenticatorAssertionResponse;
  return {
    id: passkeyId,
    clientDataJSON: base64UrlFromBytes(response.clientDataJSON),
    authenticatorData: base64UrlFromBytes(response.authenticatorData),
    signature: base64UrlFromBytes(response.signature)
  };
}

/** Abgebrochen, nicht erkannt oder zu lange gewartet: Das Betriebssystem unterscheidet das nicht. */
export const isPasskeyCancel = (cause: unknown) => cause instanceof DOMException && ['NotAllowedError', 'AbortError'].includes(cause.name);
