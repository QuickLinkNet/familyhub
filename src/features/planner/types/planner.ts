export type MagnetGroupKey = 'termine' | 'sport' | 'freizeit' | 'familie' | 'aufgaben' | 'feste' | 'besonders' | 'alltag';
export type DayPart = 'MORNING' | 'AFTERNOON' | 'EVENING';
/** Orte zum Auswählen. `SCHOOL` kommt nur aus dem Stundenplan. */
export type PlaceKey = 'WORK' | 'HOME' | 'KITA' | 'NAP' | 'HOLIDAY' | 'SICK';

/** Was auf einem Magneten steht, egal ob im Kasten oder im Planer. */
export interface MagnetFace { group: MagnetGroupKey; icon: string; title: string }

/** Magnet im Kasten. */
export interface TrayMagnet extends MagnetFace {
  /** Nur bei eigenen Magneten. */
  id?: string;
  /** Wird eine Aufgabe statt eines Termins. */
  asTask?: boolean;
  /** Gehört in „Wer ist wo?“ statt in den Kalender. */
  place?: PlaceKey;
}

export interface PlannerPerson { id: string; name: string; color: string; role: 'ADMIN' | 'PARENT' | 'CHILD' }

/** Ein Magnet in der Woche: Termin, Aufgabe oder Hausaufgabe. */
export interface PlannerItem {
  id: string;
  /** Kennung zum Ändern, bei Serien die der ganzen Serie. */
  ref: string;
  kind: 'EVENT' | 'TASK' | 'SCHOOL' | 'BIRTHDAY' | 'PUBLIC' | 'SCHOOL_HOLIDAY';
  date: string;
  /** `null` heißt ganzer Tag. */
  dayPart: DayPart | null;
  time: string | null;
  endTime: string | null;
  title: string;
  icon: string | null;
  group: MagnetGroupKey | null;
  location: string | null;
  repeat: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | null;
  surprise: boolean;
  private: boolean;
  /** Inhalt verdeckt: fremder privater Termin oder Überraschung an der Wand. */
  hidden: boolean;
  done: boolean;
  editable: boolean;
  memberIds: string[];
}

/** Gilt den ganzen Tag oder mehrere: Ferien, Geburtstag, Urlaub. */
export interface PlannerRibbon extends PlannerItem { until: string }

export interface PlannerPlace {
  memberId: string;
  date: string;
  place: PlaceKey | 'SCHOOL';
  /** Schulschluss. */
  until: string | null;
  source: 'DAY' | 'SCHOOL' | 'USUAL';
}

export interface PlannerWeek {
  today: string;
  weekStart: string;
  people: PlannerPerson[];
  magnets: PlannerItem[];
  ribbons: PlannerRibbon[];
  places: PlannerPlace[];
  /** Selbst gemachte Magnete im Kasten. */
  ownMagnets: (MagnetFace & { id: string })[];
}

export interface DayWeather { date: string; temperatureMax: number; temperatureMin: number; weatherCode: number }

/** Feld im Planer: ein Tag, mit oder ohne Tagesabschnitt. */
export interface PlannerCell { date: string; part: DayPart | null }

/** Wann ein Magnet hängt, wie ihn das Blatt abschickt. */
export interface MagnetPlan {
  date: string;
  dayPart: DayPart | null;
  time: string | null;
  memberIds: string[];
  weekly: boolean;
  surprise: boolean;
}

export type PinMagnetInput = MagnetFace & MagnetPlan & { asTask: boolean };
export type ChangeMagnetInput = MagnetFace & MagnetPlan & { from: string };
/** Mit `weekly` gilt der Ort an allen `weekdays`, 1 = Montag … 7 = Sonntag. */
export interface PlaceInput { memberId: string; date: string; place: PlaceKey | null; weekly: boolean; weekdays: number[] }
