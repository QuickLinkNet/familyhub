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

export interface MemoryShare {
  id: string;
  eventId: string;
  hasPin: boolean;
  active: boolean;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface MemoryShareCreated extends MemoryShare {
  url: string;
}

export interface MemoryAlbumShare {
  id: string;
  scope: 'ALL' | 'SELECTED';
  eventIds: string[];
  hasPin: boolean;
  active: boolean;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  url?: string | null;
}

export interface MemoryAlbumShareCreated extends MemoryAlbumShare {
  url: string;
}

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
