export interface MemoryEvent {
  id: string;
  title: string;
  description: string | null;
  eventDate: string;
  mediaCount: number;
  coverMediaId: string | null;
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

export interface MemoryEventInput {
  title: string;
  description: string;
  eventDate: string;
}
