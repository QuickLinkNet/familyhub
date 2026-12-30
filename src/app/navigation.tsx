import type { ReactNode } from 'react';
import { CalendarMonthOutlined, CallOutlined, CalendarMonthRounded, CardGiftcardOutlined, ChecklistOutlined, ChecklistRounded, CollectionsOutlined, DashboardOutlined, FamilyRestroomOutlined, FlagOutlined, FormatListBulletedOutlined, HelpOutlineRounded, HomeWorkOutlined, LocalMoviesOutlined, MusicNoteOutlined, PushPinOutlined, PushPinRounded, RestaurantMenuOutlined, RestaurantMenuRounded, SchoolOutlined, SettingsOutlined, ShoppingCartOutlined, ShoppingCartRounded, SportsEsportsRounded, StarBorderRounded, StarRounded, TuneRounded, TvOutlined } from '@mui/icons-material';
import type { AuthRole } from '../features/auth/types/auth';

export interface NavigationItem {
  label: string;
  path: string;
  icon: ReactNode;
  roles?: AuthRole[];
  /** Nur für Erwachsene: zeigt ein kleines Schloss. */
  isPrivate?: boolean;
}

export const visibleNavigation = (role: AuthRole | null | undefined) => navigationItems.filter(item => !item.roles || (role ? item.roles.includes(role) : false));

export const navigationItems: NavigationItem[] = [
  { label: 'Übersicht', path: '/', icon: <DashboardOutlined /> },
  { label: 'Wandmodus', path: '/wall', icon: <TvOutlined /> },
  { label: 'Kalender', path: '/calendar', icon: <CalendarMonthOutlined /> },
  { label: 'Fotoalben', path: '/memories', icon: <CollectionsOutlined /> },
  { label: 'Tafel', path: '/board', icon: <StarBorderRounded /> },
  { label: 'Aufgaben', path: '/tasks', icon: <ChecklistOutlined /> },
  { label: 'Einkauf', path: '/shopping', icon: <ShoppingCartOutlined /> },
  { label: 'Listen', path: '/lists', icon: <FormatListBulletedOutlined /> },
  { label: 'Essensplan', path: '/meals', icon: <RestaurantMenuOutlined /> },
  { label: 'Pinnwand', path: '/notes', icon: <PushPinOutlined /> },
  { label: 'Schule', path: '/school', icon: <SchoolOutlined /> },
  { label: 'Haushalt', path: '/household', icon: <HomeWorkOutlined /> },
  { label: 'Familienziele', path: '/goals', icon: <FlagOutlined /> },
  { label: 'Schätze', path: '/rewards', icon: <CardGiftcardOutlined /> },
  { label: 'Familie', path: '/family', icon: <FamilyRestroomOutlined /> },
  { label: 'Anrufen', path: '/calls', icon: <CallOutlined /> },
  { label: 'Spiele', path: '/games', icon: <SportsEsportsRounded /> },
  { label: 'Musik', path: '/music', icon: <MusicNoteOutlined /> },
  { label: 'Heimkino', path: '/cinema', icon: <LocalMoviesOutlined />, roles: ['ADMIN', 'PARENT'], isPrivate: true },
  { label: 'Meine Einstellungen', path: '/settings', icon: <TuneRounded /> },
  { label: 'Hilfe', path: '/help', icon: <HelpOutlineRounded /> },
  { label: 'Administration', path: '/admin', icon: <SettingsOutlined />, roles: ['ADMIN'] }
];

/** Handy: immer genau drei Ziele. Mit „Mehr“ sind es zwei links und zwei rechts vom Plus (Spec 02). Neue Bereiche gehören unter „Mehr“. */
export const phoneTabs: readonly [NavigationItem, NavigationItem, NavigationItem] = [
  { label: 'Heute', path: '/', icon: <DashboardOutlined /> },
  { label: 'Kalender', path: '/calendar', icon: <CalendarMonthRounded /> },
  { label: 'Aufgaben', path: '/tasks', icon: <ChecklistRounded /> },
];

/** Tablet: mehr Platz, dafür ohne Plus. */
export const tabletTabs: readonly NavigationItem[] = [
  ...phoneTabs,
  { label: 'Tafel', path: '/board', icon: <StarRounded /> },
  { label: 'Essen', path: '/meals', icon: <RestaurantMenuRounded /> },
  { label: 'Einkauf', path: '/shopping', icon: <ShoppingCartRounded /> },
  { label: 'Pinnwand', path: '/notes', icon: <PushPinRounded /> },
  { label: 'Spiele', path: '/games', icon: <SportsEsportsRounded /> },
];
