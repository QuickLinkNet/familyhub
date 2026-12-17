import { CalendarMonthOutlined, CardGiftcardOutlined, ChecklistOutlined, CollectionsOutlined, FamilyRestroomOutlined, FlagOutlined, HomeWorkOutlined, NotificationsNoneRounded, PushPinOutlined, RestaurantMenuOutlined, SchoolOutlined, ShoppingCartOutlined, TuneRounded } from '@mui/icons-material';
import type { SvgIconProps } from '@mui/material';
import type { ComponentType } from 'react';
import type { DashboardCardId, ProfilePreferences, WallCardId } from '../types/profilePreferences';

/** Eine Karte, die sich ein- und ausblenden und verschieben lässt. */
export type PreferenceOption<T extends string> = { id: T; label: string; Icon: ComponentType<SvgIconProps> };

export const dashboardCardOptions: PreferenceOption<DashboardCardId>[] = [
  { id: 'REMINDERS', label: 'Familienradar', Icon: NotificationsNoneRounded },
  { id: 'TODAY', label: 'Heute', Icon: CalendarMonthOutlined },
  { id: 'TASKS', label: 'Aufgaben', Icon: ChecklistOutlined },
  { id: 'MEALS', label: 'Essensplan', Icon: RestaurantMenuOutlined },
  { id: 'SHOPPING', label: 'Einkauf', Icon: ShoppingCartOutlined },
  { id: 'SCHOOL', label: 'Schule', Icon: SchoolOutlined },
  { id: 'NOTES', label: 'Pinnwand', Icon: PushPinOutlined },
  { id: 'GOALS', label: 'Familienziele', Icon: FlagOutlined },
  { id: 'REWARDS', label: 'Schätze', Icon: CardGiftcardOutlined },
  { id: 'MEMORIES', label: 'Erinnerungen', Icon: CollectionsOutlined },
  { id: 'HOUSEHOLD', label: 'Haushalt', Icon: HomeWorkOutlined },
  { id: 'FAMILY', label: 'Familie', Icon: FamilyRestroomOutlined },
  { id: 'ADMIN_SETUP', label: 'Systemstatus', Icon: TuneRounded },
];

export const wallCardOptions: PreferenceOption<WallCardId>[] = [
  { id: 'EVENTS', label: 'Termine', Icon: CalendarMonthOutlined },
  { id: 'TASKS', label: 'Aufgaben', Icon: ChecklistOutlined },
  { id: 'MEALS', label: 'Essen', Icon: RestaurantMenuOutlined },
  { id: 'SHOPPING', label: 'Einkauf', Icon: ShoppingCartOutlined },
  { id: 'NOTES', label: 'Pinnwand', Icon: PushPinOutlined },
  { id: 'REMINDERS', label: 'Familienradar', Icon: NotificationsNoneRounded },
  { id: 'GOALS', label: 'Familienziel', Icon: FlagOutlined },
  { id: 'SCHOOL', label: 'Schule', Icon: SchoolOutlined },
  { id: 'FAMILY', label: 'Familie', Icon: FamilyRestroomOutlined },
];

export const defaultDashboardCards = dashboardCardOptions.map(option => option.id);
export const defaultWallCards = wallCardOptions.map(option => option.id);

export const defaultPreferences: ProfilePreferences = {
  dashboardCards: defaultDashboardCards,
  wallCards: defaultWallCards,
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  calendarView: 'MONTH',
  calendarMemberIds: [],
  calendarIds: [],
};
