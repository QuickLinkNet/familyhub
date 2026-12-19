import { lazy, Suspense, type ReactNode } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { createBrowserRouter } from 'react-router-dom';
import { GateWaiting } from '../components/organisms/GateMessage';
import { AppShell } from './AppShell';
import { AccessibilityLayout } from './AccessibilityLayout';
import { AuthGate } from '../features/auth/components/AuthGate';
import { SetupGate } from '../features/setup/components/SetupGate';
import { RouteErrorPage } from '../components/organisms/RouteErrorPage';

const DashboardPage = lazy(() => import('../features/dashboard/pages/DashboardPage').then(module => ({ default: module.DashboardPage })));
const CalendarPage = lazy(() => import('../features/calendar/pages/CalendarPage').then(module => ({ default: module.CalendarPage })));
const MemoriesPage = lazy(() => import('../features/memories/pages/MemoriesPage').then(module => ({ default: module.MemoriesPage })));
const AlbumPage = lazy(() => import('../features/memories/pages/AlbumPage').then(module => ({ default: module.AlbumPage })));
const MemorySharePage = lazy(() => import('../features/memories/pages/MemorySharePage').then(module => ({ default: module.MemorySharePage })));
const MemoryAlbumSharePage = lazy(() => import('../features/memories/pages/MemoryAlbumSharePage').then(module => ({ default: module.MemoryAlbumSharePage })));
const FamilyPage = lazy(() => import('../features/family/pages/FamilyPage').then(module => ({ default: module.FamilyPage })));
const TasksPage = lazy(() => import('../features/tasks/pages/TasksPage').then(module => ({ default: module.TasksPage })));
const LoginPage = lazy(() => import('../features/auth/pages/LoginPage').then(module => ({ default: module.LoginPage })));
const JoinPage = lazy(() => import('../features/companion/pages/JoinPage').then(module => ({ default: module.JoinPage })));
const SetupPage = lazy(() => import('../features/setup/pages/SetupPage').then(module => ({ default: module.SetupPage })));
const NotFoundPage = lazy(() => import('../features/navigation/pages/NotFoundPage').then(module => ({ default: module.NotFoundPage })));
const ShoppingPage = lazy(() => import('../features/shopping/pages/ShoppingPage').then(module => ({ default: module.ShoppingPage })));
const AdminPage = lazy(() => import('../features/admin/pages/AdminPage').then(module => ({ default: module.AdminPage })));
const WallPage = lazy(() => import('../features/wall/pages/WallPage').then(module => ({ default: module.WallPage })));
const RewardsPage = lazy(() => import('../features/rewards/pages/RewardsPage').then(module => ({ default: module.RewardsPage })));
const MealsPage = lazy(() => import('../features/meals/pages/MealsPage').then(module => ({ default: module.MealsPage })));
const FamilyNotesPage = lazy(() => import('../features/notes/pages/FamilyNotesPage').then(module => ({ default: module.FamilyNotesPage })));
const SchoolPage = lazy(() => import('../features/school/pages/SchoolPage').then(module => ({ default: module.SchoolPage })));
const HouseholdPage = lazy(() => import('../features/household/pages/HouseholdPage').then(module => ({ default: module.HouseholdPage })));
const FamilyGoalsPage = lazy(() => import('../features/goals/pages/FamilyGoalsPage').then(module => ({ default: module.FamilyGoalsPage })));
const FamilyListsPage = lazy(() => import('../features/lists/pages/FamilyListsPage').then(module => ({ default: module.FamilyListsPage })));
const SettingsPage = lazy(() => import('../features/preferences/pages/SettingsPage').then(module => ({ default: module.SettingsPage })));
const HelpPage = lazy(() => import('../features/help/pages/HelpPage').then(module => ({ default: module.HelpPage })));
const GamesPage = lazy(() => import('../features/games/pages/GamesPage').then(module => ({ default: module.GamesPage })));

const fallback = <Box display="grid" sx={{ minHeight: 240, placeItems: 'center' }}><CircularProgress aria-label="Ansicht wird geladen" /></Box>;
const deferred = (content: ReactNode) => <Suspense fallback={fallback}>{content}</Suspense>;
const shell = (content: ReactNode) => <AppShell>{deferred(content)}</AppShell>;
const standalone = (content: ReactNode) => <Box id="main-content" component="main" tabIndex={-1} aria-label="Hauptinhalt"><Suspense fallback={<GateWaiting />}>{content}</Suspense></Box>;

export const appRouter = createBrowserRouter([
  {
    element: <AccessibilityLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <SetupGate />,
        children: [
          { path: '/setup', element: standalone(<SetupPage />) },
          {
            element: <AuthGate />,
            children: [
              { path: '/login', element: standalone(<LoginPage />) },
              { path: '/join', element: standalone(<JoinPage />) },
              { path: '/share/:token', element: standalone(<MemorySharePage />) },
              { path: '/album-share/:token', element: standalone(<MemoryAlbumSharePage />) },
              { path: '/', element: shell(<DashboardPage />) },
              { path: '/family', element: shell(<FamilyPage />) },
              { path: '/games', element: shell(<GamesPage />) },
              { path: '/calendar', element: shell(<CalendarPage />) },
              { path: '/memories', element: shell(<MemoriesPage />) },
              { path: '/memories/:eventId', element: shell(<AlbumPage />) },
              { path: '/tasks', element: shell(<TasksPage />) },
              { path: '/rewards', element: shell(<RewardsPage />) },
              { path: '/meals', element: shell(<MealsPage />) },
              { path: '/notes', element: shell(<FamilyNotesPage />) },
              { path: '/school', element: shell(<SchoolPage />) },
              { path: '/household', element: shell(<HouseholdPage />) },
              { path: '/goals', element: shell(<FamilyGoalsPage />) },
              { path: '/lists', element: shell(<FamilyListsPage />) },
              { path: '/admin', element: shell(<AdminPage />) },
              { path: '/settings', element: shell(<SettingsPage />) },
              { path: '/help', element: shell(<HelpPage />) },
              { path: '/wall', element: standalone(<WallPage />) },
              { path: '/shopping', element: shell(<ShoppingPage />) },
              { path: '*', element: shell(<NotFoundPage />) }
            ]
          }
        ]
      }
    ]
  }
], {
  basename: import.meta.env.BASE_URL
});
