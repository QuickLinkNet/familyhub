export interface CallRelayStatus {
  connected: boolean;
  /** Seit wann Cloudflare den Schlüssel ablehnt. */
  refusedAt: string | null;
}
