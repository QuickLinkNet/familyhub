import { lazy } from 'react';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useBoardSide } from '../hooks/useBoardSide';
import { BoardPage } from './BoardPage';
import { WallBoardPage } from './WallBoardPage';

const PlannerPage = lazy(() => import('../../planner/pages/PlannerPage').then(module => ({ default: module.PlannerPage })));
const WallPlannerPage = lazy(() => import('../../planner/pages/WallPlannerPage').then(module => ({ default: module.WallPlannerPage })));

/** Den Wochenplaner gibt es vorerst nur für Erwachsene (Spec 33 §6). */
const useShowsWeek = () => {
  const { side } = useBoardSide();
  const { isAdult } = useCurrentUser();
  return isAdult && side === 'woche';
};

/** Die Tafel hat zwei Seiten: Aufgaben und Woche. */
export const BoardHomePage = () => (useShowsWeek() ? <PlannerPage /> : <BoardPage />);
export const WallBoardHomePage = () => (useShowsWeek() ? <WallPlannerPage /> : <WallBoardPage />);
