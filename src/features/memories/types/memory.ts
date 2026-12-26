export interface MemoryEvent {
  id: string;
  title: string;
  description: string | null;
  eventDate: string;
  mediaCount: number;
  /** Von Hand gewähltes Titelbild. */
  coverMediaId: string | null;
  /** Oberste Bilder des Stapels, höchstens drei: erst das Titelbild, dann die neuesten Fotos. */
  pictureIds: string[];
  latestMediaAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MemoryMedia {
  id: string;
  eventId: string;
  name: string;
  mimeType: string;
  kind: 'IMAGE' | 'VIDEO';
  size: number;
  createdAt: string;
}

export interface MemoryEventDetails extends MemoryEvent {
  media: MemoryMedia[];
}

/** Was jeder geteilte Link hat, egal ob für ein Album oder für die Familie. */
export interface ShareLink {
  id: string;
  hasPin: boolean;
  active: boolean;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  /** Wann zuletzt jemand die Alben dahinter gesehen hat. */
  lastAccessedAt: string | null;
  /** `null`, wenn der Server die Adresse nicht mehr herausgibt. */
  url: string | null;
}

/** Link für genau ein Album. */
export interface MemoryShare extends ShareLink { eventId: string }

/** Familienlink für alle oder ausgewählte Alben. */
export interface MemoryAlbumShare extends ShareLink { scope: 'ALL' | 'SELECTED'; eventIds: string[] }

/** Ohne `expiresIn` bleibt beim Ändern das bisherige Ende. */
export interface ShareLinkInput { expiresIn?: string; pin: string; removePin?: boolean }
export interface MemoryAlbumShareInput extends ShareLinkInput { scope: 'ALL' | 'SELECTED'; eventIds: string[] }

export interface MemoryShareView {
  requiresPin: boolean;
  event?: MemoryEventDetails;
}

export interface MemoryAlbumShareView {
  requiresPin: boolean;
  events?: MemoryEvent[];
}

export interface MemoryEventInput {
  title: string;
  description: string;
  eventDate: string;
}

/** Vorschaugrößen der Albumfotos (lange Seite in Pixeln). */
export type MediaSize = 480 | 1600;
/** Baut die Adresse einer Albumdatei, ohne Größe das Original. */
export type MediaUrl = (id: string, size?: MediaSize) => string;
