import type { WallPresentationSettings } from '../../wall/types/wallPresentation';
import type { BackupOverview } from '../types/backup';
import type { CallRelayStatus } from '../types/callRelay';
import type { CalendarSource } from '../types/calendarSource';
import type { AdminField, FieldStatus } from '../types/field';
import type { GoogleCalendarConnection } from '../types/googleCalendar';
import type { HolidayStatus } from '../types/holiday';
import type { PushAdministration } from '../types/push';
import { ago, daysSince, duration, minutesSince } from './timeText';

/** Ab hier gilt der Wecker als stehen geblieben. */
export const ALARM_LIMIT_MINUTES = 60;
/** Ältere Sicherungen sollen erneuert werden. */
export const BACKUP_LIMIT_DAYS = 30;

const ok = (text: string): FieldStatus => ({ state: 'ok', text });
const warn = (text: string): FieldStatus => ({ state: 'warn', text });
const off = (text: string): FieldStatus => ({ state: 'off', text });

interface Synced { isActive: boolean; lastSyncStatus: string; lastSyncedAt: string | null }

export const latestSync = (sources: Synced[]) => sources.filter(source => source.isActive && source.lastSyncedAt).map(source => source.lastSyncedAt!).sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null;

/** Nur ein Fehler macht gelb. Ein alter Abgleich heißt bloß, dass niemand den Kalender geöffnet hat. */
function syncedStatus(sources: Synced[], one: string, many: string, now: Date) {
  const active = sources.filter(source => source.isActive);
  const broken = active.filter(source => source.lastSyncStatus === 'ERROR').length;
  if (active.length === 0) return off('alles aus');
  if (broken > 0) return warn(broken === 1 ? '1 antwortet nicht' : `${broken} antworten nicht`);
  const latest = latestSync(active);
  return ok([`${active.length} ${active.length === 1 ? one : many}`, latest && ago(latest, now, true)].filter(Boolean).join(' · '));
}

export function googleStatus(connection: GoogleCalendarConnection, now: Date) {
  if (!connection.configured) return off('nicht eingerichtet');
  if (!connection.connected) return warn('Anmeldung offen');
  return syncedStatus(connection.calendars, 'Kalender', 'Kalender', now);
}

export const linksStatus = (sources: CalendarSource[], now: Date) => (sources.length === 0 ? off('keine Links') : syncedStatus(sources, 'Link', 'Links', now));

export const holidayFieldStatus = (status: HolidayStatus) => (status.configured ? ok(status.regionName ?? 'eingerichtet') : off('nicht eingerichtet'));

export const alarmStopped = (push: PushAdministration, now: Date) => push.lastDispatchAt !== null && minutesSince(push.lastDispatchAt, now) > ALARM_LIMIT_MINUTES;

export function pushStatus(push: PushAdministration, now: Date) {
  if (!push.lastDispatchAt) return off('Wecker fehlt');
  if (alarmStopped(push, now)) return warn(`steht seit ${duration(push.lastDispatchAt, now, true)}`);
  if (push.active === 0) return off('kein Gerät');
  return ok(`${push.active} ${push.active === 1 ? 'Gerät' : 'Geräte'} · ${ago(push.lastDispatchAt, now, true)}`);
}

export const relayStatus = ({ connected, refusedAt, usage }: CallRelayStatus) => (refusedAt ? warn('Schlüssel abgelehnt') : connected && usage.isUsedUp ? warn('Freimenge erreicht') : connected ? ok('auch unterwegs') : off('nur im WLAN'));

export function wallStatus(wall: WallPresentationSettings) {
  const photos = wall.photos.length === 0 ? 'ohne Fotos' : `${wall.photos.length} ${wall.photos.length === 1 ? 'Foto' : 'Fotos'}`;
  return ok(wall.weatherEnabled ? `${photos} · Wetter an` : photos);
}

export const newestBackup = (overview: BackupOverview) => [...overview.backups].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0] ?? null;

export function backupStatus(overview: BackupOverview, now: Date) {
  const newest = newestBackup(overview);
  if (!newest) return warn('noch keine');
  const days = daysSince(newest.createdAt, now);
  if (days > BACKUP_LIMIT_DAYS) return warn(`${days} Tage alt`);
  return ok(days === 0 ? 'von heute' : days === 1 ? 'von gestern' : `${days} Tage alt`);
}

const counted = ['', 'Eins braucht', 'Zwei brauchen', 'Drei brauchen', 'Vier brauchen'];

/** Überschrift und Zeile darüber, sobald alle Felder geantwortet haben. */
export function boardHeading(fields: AdminField[], untouched: boolean) {
  const count = (test: (field: AdminField) => boolean) => fields.filter(test).length;
  const waiting = count(field => field.state === 'warn');
  if (untouched) return { eyebrow: `${count(field => field.state === 'off')} Felder sind noch aus`, title: 'Los', accent: 'geht’s.' };
  const eyebrow = `${count(field => field.state === 'ok')} von ${fields.length} laufen`;
  if (waiting > 0) return { eyebrow, title: counted[waiting] ?? `${waiting} brauchen`, accent: 'dich.' };
  return fields.some(field => field.failed) ? { eyebrow, title: 'Fast alles', accent: 'läuft.' } : { eyebrow, title: 'Alles läuft', accent: 'rund.' };
}
