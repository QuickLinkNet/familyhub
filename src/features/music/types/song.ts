export interface Song {
  id: string;
  title: string;
  /** Länge in Sekunden, wenn das Gerät sie beim Hochladen lesen konnte. */
  duration: number | null;
  hasCover: boolean;
  /** Leer: für alle Kinder. Kinder selbst bekommen die Liste nie zu sehen. */
  memberIds: string[];
}

export interface SongInput { title: string; memberIds: string[] }
