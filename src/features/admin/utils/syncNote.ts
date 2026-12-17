import { ageLabel, ago } from './timeText';

interface SyncedSource { isActive: boolean; lastSyncStatus: string; lastSyncedAt: string | null; lastSyncMessage: string | null }

/** Zeile unter einem Kalender: wann zuletzt abgeglichen oder was klemmt. */
export function syncNote(source: SyncedSource, now: Date) {
  if (!source.isActive) return 'ausgeblendet';
  if (source.lastSyncStatus === 'ERROR') {
    const problem = source.lastSyncMessage?.replace(/\.$/, '') || 'Antwortet nicht';
    return source.lastSyncedAt ? `${problem} · Stand ${ageLabel(source.lastSyncedAt, now)}` : problem;
  }
  return source.lastSyncedAt ? ago(source.lastSyncedAt, now) : 'noch nie abgeglichen';
}
