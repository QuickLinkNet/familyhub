import type { Tick } from '../components/TickList';
import type { MediaBackupOverview, MediaPart, MediaPartResult } from '../types/mediaBackup';
import { fileSize } from './backupText';

export type MediaRestoreReport = Omit<MediaPartResult, 'missingCount'> & { missingCount: number | null; failed: { name: string; reason: string }[] };

const LISTED = 3;
const count = (value: number, one: string, many: string) => `${value.toLocaleString('de-DE')} ${value === 1 ? one : many}`;
const files = (value: number) => count(value, 'Datei', 'Dateien');
const listed = (names: string[], total = names.length) => `${names.slice(0, LISTED).join(', ')}${total > LISTED ? ` und ${total - LISTED} weitere` : ''}`;

export const partNote = (part: MediaPart) => `${files(part.fileCount)} · ${fileSize(part.size)}`;

export function mediaSummary({ photoCount, videoCount, size }: MediaBackupOverview) {
  if (photoCount + videoCount === 0) return 'Noch keine Fotos oder Videos in den Alben.';
  return `${count(photoCount, 'Foto', 'Fotos')} und ${count(videoCount, 'Video', 'Videos')}, zusammen ${fileSize(size)}.`;
}

export const missingText = ({ missingCount, missing }: MediaBackupOverview) =>
  `${files(missingCount)} aus den Alben ${missingCount === 1 ? 'fehlt' : 'fehlen'} auf dem Server: ${listed(missing.map(({ name, album }) => `${name} (${album})`), missingCount)}. Spiel die passenden Teile ein.`;

/** Was nach dem Einspielen passiert ist, Probleme zuerst. */
export function reportTicks(report: MediaRestoreReport): Tick[] {
  const ticks: Tick[] = report.failed.map(({ name, reason }) => ({ text: `${name}: ${reason}`, state: 'warn' }));
  if (report.damaged.length > 0) ticks.push({ text: `${files(report.damaged.length)} beschädigt: ${listed(report.damaged)}`, state: 'warn' });
  if (report.different > 0) ticks.push({ text: `${files(report.different)} auf dem Server ${report.different === 1 ? 'weicht' : 'weichen'} ab und ${report.different === 1 ? 'blieb' : 'blieben'} unverändert`, state: 'warn' });
  if (report.installed > 0) ticks.push({ text: `${files(report.installed)} zurückgeholt` });
  if (report.present > 0) ticks.push({ text: `${files(report.present)} ${report.present === 1 ? 'war' : 'waren'} schon da` });
  if (report.unknown > 0) ticks.push({ text: `${files(report.unknown)} übersprungen, weil sie in keinem Album ${report.unknown === 1 ? 'steht' : 'stehen'}` });
  if (report.missingCount === 0) ticks.push({ text: 'Alle Alben sind vollständig' });
  return ticks;
}
