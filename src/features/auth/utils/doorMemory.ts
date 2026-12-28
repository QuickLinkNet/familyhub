/** Was sich dieses Handy für die Haustür merkt. Namen, Passwörter und Fingerabdrücke gehören nicht dazu. */
export interface DoorMemory {
  /** Kennung des Fingerabdruck-Schlüssels auf diesem Handy. */
  passkeyId?: string;
  /** „Ohne Finger weiter“ gewählt: nicht noch einmal fragen. */
  fingerDeclined?: boolean;
}

const storageKey = 'familyhub:door';

export function readDoorMemory(): DoorMemory {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    return typeof stored === 'object' && stored !== null ? stored as DoorMemory : {};
  } catch {
    return {};
  }
}

export function rememberAtDoor(change: DoorMemory) {
  try { localStorage.setItem(storageKey, JSON.stringify({ ...readDoorMemory(), ...change })); } catch { /* Speicher darf blockiert sein. */ }
}
