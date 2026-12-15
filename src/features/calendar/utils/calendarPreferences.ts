import type { CalendarView } from '../components/CalendarHeader';
import type { CalendarPreferenceView } from '../../preferences/types/profilePreferences';

export const viewFromPreference: Record<CalendarPreferenceView, CalendarView> = { DAY: 'day', TIMELINE: 'timeline', FIVE_DAY: 'five-day', WEEK: 'week', MONTH: 'month' };
export const preferenceFromView: Record<CalendarView, CalendarPreferenceView> = { day: 'DAY', timeline: 'TIMELINE', 'five-day': 'FIVE_DAY', week: 'WEEK', month: 'MONTH' };
