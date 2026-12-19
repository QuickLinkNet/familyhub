import { useRouteError } from 'react-router-dom';
import { AppErrorView } from './AppErrorBoundary';

/** Eigene Router-Fehlerseite statt der technischen React-Router-Standardansicht. */
export function RouteErrorPage() {
  return <AppErrorView error={useRouteError()} />;
}
