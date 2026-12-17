import type { BackupFile } from '../types/backup';

const reasons: Record<string, string> = { manual: 'von Hand', 'before-migration': 'vor einem Update', 'before-restore': 'vor dem Zurückholen' };

export const fileSize = (bytes: number) => (bytes < 1_048_576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1_048_576).toLocaleString('de-DE', { maximumFractionDigits: 1 })} MB`);
export const backupNote = (backup: BackupFile) => `${reasons[backup.reason] ?? backup.reason} · ${fileSize(backup.size)}`;
