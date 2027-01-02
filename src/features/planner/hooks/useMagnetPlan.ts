import { useState } from 'react';
import type { DayPart, MagnetPlan } from '../types/planner';

/** Auswahl bei „Wann?“: ein Abschnitt, eine Uhrzeit oder der ganze Tag. */
export type WhenChoice = DayPart | 'TIME' | 'DAY';

/** Alle Angaben im Blatt: wer, welcher Tag, wann, jede Woche, Überraschung. */
export function useMagnetPlan(start: MagnetPlan) {
  const [memberIds, setMemberIds] = useState(start.memberIds);
  const [date, setDate] = useState(start.date);
  const [when, setWhen] = useState<WhenChoice>(start.time ? 'TIME' : start.dayPart ?? 'DAY');
  const [time, setTime] = useState(start.time ?? '15:00');
  const [weekly, setWeekly] = useState(start.weekly);
  const [surprise, setSurprise] = useState(start.surprise);
  const plan: MagnetPlan = {
    memberIds, date, weekly, surprise,
    time: when === 'TIME' ? time : null,
    dayPart: when === 'TIME' || when === 'DAY' ? null : when,
  };
  return { plan, ready: when !== 'TIME' || time !== '', when, setWhen, time, setTime, setMemberIds, setDate, setWeekly, setSurprise };
}

export type MagnetPlanForm = ReturnType<typeof useMagnetPlan>;
