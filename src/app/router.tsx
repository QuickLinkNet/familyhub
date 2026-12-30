import { lazy, Suspense, type ReactNode } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { createBrowserRouter } from 'react-router-dom';
import { GateWaiting } from '../components/organisms/GateMessage';
import { AppShell } from './AppShell';
import { AccessibilityLayout } from './AccessibilityLayout';
import { HomeRoute } from './HomeRoute';
import { AuthGate } from '../features/auth/components/AuthGate';
import { CallHost } from '../features/calls/components/CallHost';
import { GameExitGuard } from '../features/games/components/GameExitGuard';
import { SetupGate } from '../features/setup/components/SetupGate';
import { RouteErrorPage } from '../components/organisms/RouteErrorPage';

const CalendarPage = lazy(() => import('../features/calendar/pages/CalendarPage').then(module => ({ default: module.CalendarPage })));
const CallsPage = lazy(() => import('../features/calls/pages/CallsPage').then(module => ({ default: module.CallsPage })));
const MemoriesPage = lazy(() => import('../features/memories/pages/MemoriesPage').then(module => ({ default: module.MemoriesPage })));
const AlbumPage = lazy(() => import('../features/memories/pages/AlbumPage').then(module => ({ default: module.AlbumPage })));
const SharedLinksPage = lazy(() => import('../features/memories/pages/SharedLinksPage').then(module => ({ default: module.SharedLinksPage })));
const MemorySharePage = lazy(() => import('../features/memories/pages/MemorySharePage').then(module => ({ default: module.MemorySharePage })));
const MemoryAlbumSharePage = lazy(() => import('../features/memories/pages/MemoryAlbumSharePage').then(module => ({ default: module.MemoryAlbumSharePage })));
const FamilyPage = lazy(() => import('../features/family/pages/FamilyPage').then(module => ({ default: module.FamilyPage })));
const TasksPage = lazy(() => import('../features/tasks/pages/TasksPage').then(module => ({ default: module.TasksPage })));
const LoginPage = lazy(() => import('../features/auth/pages/LoginPage').then(module => ({ default: module.LoginPage })));
const StartPage = lazy(() => import('../features/companion/pages/StartPage').then(module => ({ default: module.StartPage })));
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
const StartGuidePage = lazy(() => import('../features/help/pages/StartGuidePage').then(module => ({ default: module.StartGuidePage })));
const HelpPage = lazy(() => import('../features/help/pages/HelpPage').then(module => ({ default: module.HelpPage })));
const GamesPage = lazy(() => import('../features/games/pages/GamesPage').then(module => ({ default: module.GamesPage })));
const GameLibraryPage = lazy(() => import('../features/games/pages/GameLibraryPage').then(module => ({ default: module.GameLibraryPage })));
const SafariPage = lazy(() => import('../features/games/safari/SafariPage').then(module => ({ default: module.SafariPage })));
const FunGamePage = lazy(() => import('../features/games/safari/FunGamePage').then(module => ({ default: module.FunGamePage })));
const BoardPage = lazy(() => import('../features/board/pages/BoardPage').then(module => ({ default: module.BoardPage })));
const WallBoardPage = lazy(() => import('../features/board/pages/WallBoardPage').then(module => ({ default: module.WallBoardPage })));
const GolfPage = lazy(() => import('../features/games/golf/GolfPage').then(module => ({ default: module.GolfPage })));
const MemoryPage = lazy(() => import('../features/games/memory/MemoryPage').then(module => ({ default: module.MemoryPage })));
const SternhafenPage = lazy(() => import('../features/games/sternhafen/SternhafenPage').then(module => ({ default: module.SternhafenPage })));
const NumberFunPage = lazy(() => import('../features/games/arcade/NumberFunPage').then(module => ({ default: module.NumberFunPage })));
const CloudWorksPage = lazy(() => import('../features/games/arcade/CloudWorksPage').then(module => ({ default: module.CloudWorksPage })));

const MusicPage = lazy(() => import('../features/music/pages/MusicPage').then(module => ({ default: module.MusicPage })));
const CinemaLayout = lazy(() => import('../features/cinema/pages/CinemaLayout').then(module => ({ default: module.CinemaLayout })));
const CinemaPage = lazy(() => import('../features/cinema/pages/CinemaPage').then(module => ({ default: module.CinemaPage })));
const TitlePage = lazy(() => import('../features/cinema/pages/TitlePage').then(module => ({ default: module.TitlePage })));
const VotePage = lazy(() => import('../features/meal-poll/pages/VotePage').then(module => ({ default: module.VotePage })));
const NightPage = lazy(() => import('../features/cinema/pages/NightPage').then(module => ({ default: module.NightPage })));

const fallback = <Box display="grid" sx={{ minHeight: 240, placeItems: 'center' }}><CircularProgress aria-label="Ansicht wird geladen" /></Box>;
const deferred = (content: ReactNode) => <Suspense fallback={fallback}>{content}</Suspense>;
const shell = (content: ReactNode) => <AppShell>{deferred(content)}</AppShell>;
const standalone = (content: ReactNode) => <Box id="main-content" component="main" tabIndex={-1} aria-label="Hauptinhalt"><Suspense fallback={<GateWaiting />}>{content}</Suspense></Box>;

export const appRouter = createBrowserRouter([
  {
    element: <AccessibilityLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      ...(import.meta.env.DEV ? [
        { element: <GameExitGuard />, children: [
          { path: '/games/safari-demo', element: standalone(<SafariPage demo />) },
          { path: '/games/memory-demo', element: standalone(<MemoryPage />) },
          { path: '/games/sternhafen-demo', element: standalone(<SternhafenPage demo />) },
          { path: '/games/zahlenfunken-demo', element: standalone(<NumberFunPage demo />) },
          { path: '/games/wolkenwerft-demo', element: standalone(<CloudWorksPage demo />) },
          { path: '/games/golf-demo', element: standalone(<GolfPage demo />) },
          { path: '/games/quiz-demo', element: standalone(<GamesPage demo />) },
          { path: '/games/safari-demo/play/memory', element: standalone(<MemoryPage />) },
          { path: '/games/safari-demo/play/:game', element: standalone(<FunGamePage demo />) }
        ] },
        { path: '/games/library-demo', element: standalone(<GameLibraryPage demo />) }
      ] : []),
      {
        element: <SetupGate />,
        children: [
          { path: '/setup', element: standalone(<SetupPage />) },
          {
            element: <AuthGate />,
            children: [{ element: <CallHost />, children: [
              { path: '/login', element: standalone(<LoginPage />) },
              { path: '/join', element: standalone(<JoinPage />) },
              { path: '/kind/:key', element: standalone(<StartPage />) },
              { path: '/start', element: standalone(<StartPage />) },
              { path: '/share/:token', element: standalone(<MemorySharePage />) },
              { path: '/album-share/:token', element: standalone(<MemoryAlbumSharePage />) },
              { path: '/', element: shell(<HomeRoute />) },
              { path: '/family', element: shell(<FamilyPage />) },
              { path: '/calls', element: shell(<CallsPage />) },
              { path: '/games', element: shell(<GameLibraryPage />) },
              { element: <GameExitGuard />, children: [
                { path: '/games/quiz', element: shell(<GamesPage />) },
                { path: '/games/safari', element: standalone(<SafariPage />) },
                { path: '/games/sternhafen', element: standalone(<SternhafenPage />) },
                { path: '/games/zahlenfunken', element: standalone(<NumberFunPage />) },
                { path: '/games/wolkenwerft', element: standalone(<CloudWorksPage />) },
                { path: '/games/golf', element: shell(<GolfPage />) },
                { path: '/games/memory', element: shell(<MemoryPage />) },
                { path: '/games/play/memory', element: shell(<MemoryPage />) },
                { path: '/games/play/:game', element: standalone(<FunGamePage />) }
              ] },
              { path: '/calendar', element: shell(<CalendarPage />) },
              { path: '/memories', element: shell(<MemoriesPage />) },
              { path: '/memories/links', element: shell(<SharedLinksPage />) },
              { path: '/memories/:eventId', element: shell(<AlbumPage />) },
              { path: '/board', element: shell(<BoardPage />) },
              { path: '/tasks', element: shell(<TasksPage />) },
              { path: '/rewards', element: shell(<RewardsPage />) },
              { path: '/meals', element: shell(<MealsPage />) },
              { path: '/meals/vote', element: shell(<VotePage />) },
              { path: '/notes', element: shell(<FamilyNotesPage />) },
              { path: '/school', element: shell(<SchoolPage />) },
              { path: '/household', element: shell(<HouseholdPage />) },
              { path: '/goals', element: shell(<FamilyGoalsPage />) },
              { path: '/lists', element: shell(<FamilyListsPage />) },
              { path: '/cinema', element: shell(<CinemaLayout />), children: [
                { index: true, element: deferred(<CinemaPage />) },
                { path: 'night', element: deferred(<NightPage />) },
                { path: ':titleId', element: deferred(<TitlePage />) }
              ] },
              { path: '/music', element: shell(<MusicPage />) },
              { path: '/admin', element: shell(<AdminPage />) },
              { path: '/settings', element: shell(<SettingsPage />) },
              { path: '/help', element: shell(<HelpPage />) },
              { path: '/help/startklar', element: shell(<StartGuidePage />) },
              { path: '/wall', element: standalone(<WallPage />) },
              { path: '/wall/board', element: standalone(<WallBoardPage />) },
              { path: '/shopping', element: shell(<ShoppingPage />) },
              { path: '*', element: shell(<NotFoundPage />) }
            ] }]
          }
        ]
      }
    ]
  }
], {
  basename: import.meta.env.BASE_URL
});
