import type { BackupFile } from '../types/backup';

const reasons: Record<string, string> = { manual: 'von Hand', 'before-migration': 'vor einem Update', 'before-restore': 'vor dem Zurückholen' };

const GIGABYTE = 1_073_741_824;
const decimal = (value: number) => value.toLocaleString('de-DE', { maximumFractionDigits: 1 });

export function fileSize(bytes: number) {
  if (bytes < 1_048_576) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return bytes < GIGABYTE ? `${decimal(bytes / 1_048_576)} MB` : `${decimal(bytes / GIGABYTE)} GB`;
}

export const backupNote = (backup: BackupFile) => `${reasons[backup.reason] ?? backup.reason} · ${fileSize(backup.size)}`;
