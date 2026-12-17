import { BeachAccessOutlined, BrushOutlined, Google, GppGoodOutlined, LinkRounded, NotificationsNoneRounded, TvOutlined } from '@mui/icons-material';
import type { UseQueryResult } from '@tanstack/react-query';
import { useAppearance } from '../../../app/providers/AppearanceProvider';
import { useNow } from '../../../hooks/useNow';
import { useWallPresentationSettings } from '../../wall/hooks/useWallPresentation';
import type { AdminField, FieldStatus } from '../types/field';
import { backupStatus, boardHeading, googleStatus, holidayFieldStatus, linksStatus, pushStatus, wallStatus } from '../utils/fieldStatus';
import { useBackups } from './useBackups';
import { useCalendarSources } from './useCalendarSources';
import { useGoogleConnection } from './useGoogleCalendar';
import { useHolidayStatus } from './useHolidays';
import { usePushAdministration } from './usePushAdministration';

/** Sieben Lampen aus den vorhandenen Antworten. Fällt eine aus, bleiben die anderen nutzbar. */
export function useAdminStatus() {
  const now = useNow();
  const { presetId } = useAppearance();
  const google = useGoogleConnection();
  const links = useCalendarSources();
  const holidays = useHolidayStatus();
  const push = usePushAdministration();
  const wall = useWallPresentationSettings();
  const backups = useBackups();
  const queries = [google, links, holidays, push, wall, backups];

  const field = <T>(base: Pick<AdminField, 'id' | 'title' | 'icon' | 'helpTopic'>, query: UseQueryResult<T>, status: (data: T) => FieldStatus): AdminField => ({
    ...base,
    ...(query.data === undefined ? { state: 'off', text: 'nicht erreichbar' } : status(query.data)),
    failed: query.data === undefined && query.isError,
  });
  const fields: AdminField[] = [
    field({ id: 'google', title: 'Google Kalender', icon: Google, helpTopic: 'google-calendar' }, google, data => googleStatus(data, now)),
    field({ id: 'links', title: 'Kalender-Links', icon: LinkRounded }, links, data => linksStatus(data, now)),
    field({ id: 'ferien', title: 'Ferien', icon: BeachAccessOutlined, helpTopic: 'holidays' }, holidays, holidayFieldStatus),
    field({ id: 'nachrichten', title: 'Nachrichten', icon: NotificationsNoneRounded, helpTopic: 'push' }, push, data => pushStatus(data, now)),
    field({ id: 'wand', title: 'Wandmodus', icon: TvOutlined }, wall, wallStatus),
    field({ id: 'sicherung', title: 'Sicherung', icon: GppGoodOutlined, helpTopic: 'backups' }, backups, data => backupStatus(data, now)),
    { id: 'design', title: 'Design', icon: BrushOutlined, state: 'ok', text: presetId === 'atelier' ? 'Atelier' : 'Klassisch', failed: false },
  ];
  const untouched = google.data?.configured === false && links.data?.length === 0 && backups.data?.backups.length === 0;

  return {
    now,
    fields,
    loading: queries.some(query => query.isPending),
    allFailed: queries.every(query => query.data === undefined && query.isError),
    heading: boardHeading(fields, untouched),
    data: { google: google.data, links: links.data, holidays: holidays.data, push: push.data, wall: wall.data, backups: backups.data },
    retry: () => queries.filter(query => query.isError).forEach(query => void query.refetch()),
  };
}

export type AdminData = ReturnType<typeof useAdminStatus>['data'];
