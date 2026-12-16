import type { ReactNode } from 'react';
import { CalendarMonthOutlined, CardGiftcardOutlined, ChecklistOutlined, CollectionsOutlined, DashboardOutlined, FamilyRestroomOutlined, FlagOutlined, FormatListBulletedOutlined, HelpOutlineRounded, HomeWorkOutlined, PushPinOutlined, RestaurantMenuOutlined, SchoolOutlined, SettingsOutlined, ShoppingCartOutlined, TuneRounded, TvOutlined } from '@mui/icons-material';
import type { AuthRole } from '../features/auth/types/auth';

export interface NavigationItem {
  label: string;
  path: string;
  icon: ReactNode;
  mobile: boolean;
  roles?: AuthRole[];
}

export const navigationItems: NavigationItem[] = [
  { label: 'Übersicht', path: '/', icon: <DashboardOutlined />, mobile: true },
  { label: 'Wandmodus', path: '/wall', icon: <TvOutlined />, mobile: false },
  { label: 'Kalender', path: '/calendar', icon: <CalendarMonthOutlined />, mobile: true },
  { label: 'Erinnerungen', path: '/memories', icon: <CollectionsOutlined />, mobile: true },
  { label: 'Aufgaben', path: '/tasks', icon: <ChecklistOutlined />, mobile: true },
  { label: 'Einkauf', path: '/shopping', icon: <ShoppingCartOutlined />, mobile: true },
  { label: 'Listen', path: '/lists', icon: <FormatListBulletedOutlined />, mobile: false },
  { label: 'Essensplan', path: '/meals', icon: <RestaurantMenuOutlined />, mobile: true },
  { label: 'Pinnwand', path: '/notes', icon: <PushPinOutlined />, mobile: false },
  { label: 'Schule', path: '/school', icon: <SchoolOutlined />, mobile: false },
  { label: 'Haushalt', path: '/household', icon: <HomeWorkOutlined />, mobile: false },
  { label: 'Familienziele', path: '/goals', icon: <FlagOutlined />, mobile: false },
  { label: 'Schätze', path: '/rewards', icon: <CardGiftcardOutlined />, mobile: false },
  { label: 'Familie', path: '/family', icon: <FamilyRestroomOutlined />, mobile: false },
  { label: 'Meine Einstellungen', path: '/settings', icon: <TuneRounded />, mobile: false },
  { label: 'Hilfe', path: '/help', icon: <HelpOutlineRounded />, mobile: false },
  { label: 'Administration', path: '/admin', icon: <SettingsOutlined />, mobile: false, roles: ['ADMIN'] }
];
