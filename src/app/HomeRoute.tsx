import { lazy } from 'react';
import { useCurrentUser } from '../features/auth/hooks/useCurrentUser';

const DashboardPage = lazy(() => import('../features/dashboard/pages/DashboardPage').then(module => ({ default: module.DashboardPage })));
const KidHomePage = lazy(() => import('../features/kid-home/pages/KidHomePage').then(module => ({ default: module.KidHomePage })));

/** Startseite: Kinder sehen „Mein Tag“, Eltern und Admins weiter ihre Übersicht. */
export function HomeRoute() {
  const { user } = useCurrentUser();
  return user?.role === 'CHILD' ? <KidHomePage /> : <DashboardPage />;
}
