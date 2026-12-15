import { Alert } from '@mui/material';
import { ApiError } from '../../../services/apiClient';

interface CalendarStatusProps {
  eventsError: unknown;
  calendarsError: unknown;
  familyError: unknown;
  preferencesError: unknown;
  saveError: unknown;
}

export function CalendarStatus({
  eventsError, calendarsError, familyError, preferencesError, saveError
}: CalendarStatusProps) {
  return <>
    {eventsError && <Alert severity="error">{eventsError instanceof ApiError ? eventsError.message : 'Die Termine konnten nicht geladen werden.'}</Alert>}
    {calendarsError && <Alert severity="error">{calendarsError instanceof ApiError ? calendarsError.message : 'Die Kalender konnten nicht geladen werden.'}</Alert>}
    {familyError && <Alert severity="error">Die Familienprofile konnten nicht geladen werden.</Alert>}
    {preferencesError && <Alert severity="error">Dein Kalenderstandard konnte nicht geladen werden.</Alert>}
    {saveError && <Alert severity="error">Dein Kalenderstandard konnte nicht gespeichert werden.</Alert>}
  </>;
}
