import type { CalendarEvent } from '../../calendar/types/calendar';
import type { FamilyGoal } from '../../goals/types/familyGoal';
import type { Task } from '../../tasks/types/task';
import type { WallPresentation } from '../types/wallPresentation';

export const wallShowcaseCards = ['EVENTS', 'TASKS', 'GOALS'] as const;

function atDay(now: Date, offset: number, hour: number, minute = 0) {
  const date = new Date(now);
  date.setHours(hour, minute, 0, 0);
  date.setDate(date.getDate() + offset);
  return date;
}

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function event(now: Date, id: string, title: string, offset: number, startsAt: number, endsAt: number, color: string, calendar: string, location: string | null): CalendarEvent {
  const createdAt = now.toISOString();
  return {
    id, seriesId: null, calendar: { id: `calendar-${id}`, name: calendar, color }, title,
    description: null, location, startsAt: atDay(now, offset, startsAt).toISOString(),
    endsAt: atDay(now, offset, endsAt).toISOString(), allDay: false, isPrivate: false,
    createdBy: null, members: [], createdAt, updatedAt: createdAt, source: 'LOCAL',
    editable: true, recurrence: null
  };
}

function task(now: Date, id: string, title: string, offset: number, name: string, color: string): Task {
  const createdAt = now.toISOString();
  return {
    id, title, description: null, assignedMember: { id: `member-${id}`, name, color },
    dueDate: localDate(atDay(now, offset, 12)), priority: 'MEDIUM', status: 'OPEN',
    requiresVerification: false, rewardPoints: 0, routinePeriod: null, repeatDays: [],
    seriesId: null, completedAt: null, createdAt, updatedAt: createdAt
  };
}

export function createWallShowcase(now: Date): { presentation: WallPresentation; events: CalendarEvent[]; tasks: Task[]; goal: FamilyGoal } {
  const today = localDate(now);
  return {
    presentation: {
      greeting: 'Schön, dass ihr da seid', weatherEnabled: true, weatherLocation: 'Musterstadt',
      weatherLatitude: null, weatherLongitude: null, photos: [],
      weather: {
        temperature: 18, apparentTemperature: 17, weatherCode: 3, isDay: true,
        forecast: [
          { date: today, minimum: 12, maximum: 19, precipitationProbability: 15, weatherCode: 2 },
          { date: localDate(atDay(now, 1, 12)), minimum: 10, maximum: 17, precipitationProbability: 25, weatherCode: 3 },
          { date: localDate(atDay(now, 2, 12)), minimum: 11, maximum: 18, precipitationProbability: 10, weatherCode: 1 }
        ]
      }
    },
    events: [
      event(now, 'breakfast', 'Gemeinsames Frühstück', 1, 8, 9, '#D6855F', 'Familie', null),
      event(now, 'football', 'Fußballtraining', 1, 16, 18, '#5B7DB1', 'Freizeit', 'Sporthalle'),
      event(now, 'library', 'Bücherei', 3, 15, 16, '#345B48', 'Familie', 'Stadtbibliothek'),
      event(now, 'school', 'Schulfest', 5, 9, 11, '#7D8E32', 'Schule', 'Grundschule'),
      event(now, 'family-night', 'Familienabend', 6, 18, 20, '#D6855F', 'Familie', null)
    ],
    tasks: [
      task(now, 'room', 'Kinderzimmer aufräumen', 1, 'Mia', '#6E8FC2'),
      task(now, 'table', 'Tisch decken', 1, 'Paul', '#7D983A'),
      task(now, 'plants', 'Pflanzen gießen', 2, 'Lena', '#D6855F'),
      task(now, 'schoolbag', 'Schultasche vorbereiten', 2, 'Mia', '#6E8FC2')
    ],
    goal: {
      id: 'showcase-goal', title: 'Ein Wochenende am Meer', description: null, icon: '🌊',
      color: '#D6855F', targetValue: 100, currentValue: 68, dueDate: null,
      completedAt: null, createdAt: now.toISOString(), updatedAt: now.toISOString()
    }
  };
}
