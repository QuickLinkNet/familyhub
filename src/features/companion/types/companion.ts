import type { AuthUser } from '../../auth/types/auth';

export interface MobileInvitation {
  url: string;
  expiresAt: string;
  profile: AuthUser;
}

export interface InvitationPreview {
  expiresAt: string;
  profile: AuthUser;
}

/** Eigene Adresse eines Kindes. Ohne `url` gibt es noch keine. */
export interface KidAddress {
  url: string | null;
  usedAt: string | null;
}

export interface AuthDevice {
  id: string;
  profile: { id: string; name: string; color: string };
  label: string;
  /** Lesbarer Name, etwa „Chrome“. */
  browser: string | null;
  /** „Angemeldet bleiben“ gilt auf diesem Gerät. */
  remembered: boolean;
  /** Die eigene Adresse eines Kindes: öffnet ohne PIN. */
  startKey: boolean;
  createdAt: string;
  lastSeenAt: string;
  revokedAt: string | null;
  /** Öffnet die Haustür mit Finger, auch wenn das Gerät gerade abgemeldet ist. */
  passkey: boolean;
  current: boolean;
}
