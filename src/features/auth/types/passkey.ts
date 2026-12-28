/** Optionen wie bei WebAuthn, Binärwerte als Base64Url. */
export type PasskeyCreationOptions = Omit<PublicKeyCredentialCreationOptions, 'challenge' | 'user'> & {
  challenge: string;
  user: { id: string; name: string; displayName: string };
};
export type PasskeyRequestOptions = Omit<PublicKeyCredentialRequestOptions, 'challenge' | 'allowCredentials'> & { challenge: string };

export interface PasskeyCreation {
  clientDataJSON: string;
  attestationObject: string;
}

export interface PasskeyAnswer {
  id: string;
  clientDataJSON: string;
  authenticatorData: string;
  signature: string;
}

export interface Passkey {
  id: string;
  createdAt: string;
  lastUsedAt: string | null;
}
