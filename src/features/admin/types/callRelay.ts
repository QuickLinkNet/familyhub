export interface CallRelayStatus {
  connected: boolean;
  /** Seit wann Cloudflare den Schlüssel ablehnt. */
  refusedAt: string | null;
  /** Höchstens verbraucht in den letzten 31 Tagen. Ist es aufgebraucht, vermittelt FamilyHub nicht mehr. */
  usage: { gigabytes: number; limit: number; isUsedUp: boolean };
}
